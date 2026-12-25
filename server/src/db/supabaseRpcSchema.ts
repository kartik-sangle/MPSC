export const SUPABASE_RPC_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS app_sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  );

  -- Lock down direct PostgREST table/view access for anon & authenticated roles
  DO $$
  DECLARE t TEXT;
  BEGIN
    FOR t IN SELECT unnest(ARRAY[
      'users','otps','app_sessions','track_progress','mains_hub_unlocks',
      'track_length_progress','mains_hub_length_unlocks','mock_tests',
      'test_attempts','pyq_analyses','mains_evaluations','ai_trick_cache',
      'user_custom_tricks','user_trick_bookmarks','custom_tricks',
      'question_bank','reference_materials','question_reports','user_seen_questions','app_settings'
    ])
    LOOP
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    END LOOP;
  END $$;

  REVOKE ALL ON TABLE public.attempts, public.cached_tests, public.saved_tricks FROM anon, authenticated;

  CREATE OR REPLACE FUNCTION public.mpsc_normalize_phone(p_input TEXT)
  RETURNS TEXT
  LANGUAGE plpgsql
  IMMUTABLE
  AS $$
  DECLARE v_digits TEXT;
  BEGIN
    IF p_input IS NULL THEN RETURN NULL; END IF;
    v_digits := regexp_replace(p_input, '\\D', '', 'g');
    v_digits := regexp_replace(v_digits, '^0+', '');
    IF length(v_digits) > 10 AND left(v_digits, 2) = '91' THEN
      v_digits := right(v_digits, 10);
    END IF;
    IF length(v_digits) <> 10 OR v_digits !~ '^[6-9]\\d{9}$' THEN
      RETURN NULL;
    END IF;
    RETURN '+91' || v_digits;
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_session_user_id(p_token TEXT)
  RETURNS INTEGER
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE v_uid INTEGER;
  BEGIN
    IF p_token IS NULL OR length(trim(p_token)) < 16 THEN
      RETURN NULL;
    END IF;
    SELECT s.user_id INTO v_uid
    FROM public.app_sessions s
    JOIN public.users u ON u.id = s.user_id
    WHERE s.token = p_token AND s.expires_at > NOW() AND u.is_verified = 1;
    RETURN v_uid;
  END;
  $$;

  REVOKE ALL ON FUNCTION public.mpsc_session_user_id(TEXT) FROM PUBLIC, anon, authenticated;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_login(
    p_phone TEXT,
    p_password TEXT,
    p_full_name TEXT DEFAULT '',
    p_is_signup BOOLEAN DEFAULT FALSE
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_phone TEXT;
    v_hash TEXT;
    v_expected TEXT;
    v_uid INTEGER;
    v_existing_name TEXT;
    v_clean_name TEXT;
    v_resolved_name TEXT;
    v_token TEXT;
  BEGIN
    v_phone := public.mpsc_normalize_phone(p_phone);
    IF v_phone IS NULL THEN
      RAISE EXCEPTION 'INVALID_PHONE';
    END IF;

    IF v_phone = '+917350170707' THEN
      v_expected := '7fe341fc7c1fc8462552d0baf543cd7eb9725f4bbfbca58bee67f6035163e195';
    ELSIF v_phone = '+918767839834' THEN
      v_expected := 'c36afcdf9a2e2ed5b78a7671b8e4a0c6ee3aa6fb7976dd5a69dab2f13e78c11d';
    ELSE
      RAISE EXCEPTION 'ACCESS_RESTRICTED';
    END IF;

    v_hash := encode(extensions.digest('mpsc-2026-auth-v1:' || v_phone || ':' || COALESCE(p_password, ''), 'sha256'), 'hex');
    IF v_hash <> v_expected THEN
      RAISE EXCEPTION 'INVALID_CREDENTIALS';
    END IF;

    v_clean_name := trim(COALESCE(p_full_name, ''));

    SELECT id, full_name INTO v_uid, v_existing_name
    FROM public.users WHERE phone = v_phone;

    IF v_uid IS NOT NULL THEN
      v_resolved_name := CASE
        WHEN p_is_signup AND v_clean_name <> '' THEN v_clean_name
        WHEN v_phone = '+917350170707' THEN 'Kartik Sangle'
        ELSE 'Yash Gangurde'
      END;
      UPDATE public.users
      SET full_name = v_resolved_name, password_hash = v_hash, is_verified = 1
      WHERE id = v_uid;
    ELSE
      v_resolved_name := CASE
        WHEN v_clean_name <> '' THEN v_clean_name
        WHEN v_phone = '+917350170707' THEN 'Kartik Sangle'
        ELSE 'Yash Gangurde'
      END;
      INSERT INTO public.users (phone, full_name, password_hash, is_verified, created_at)
      VALUES (v_phone, v_resolved_name, v_hash, 1, NOW())
      RETURNING id INTO v_uid;
    END IF;

    INSERT INTO public.mains_hub_unlocks (user_id, hub_id, unlocked)
    SELECT v_uid, h, 0 FROM unnest(ARRAY['group_c_mains','group_b_mains','rajya_seva_mains','tech_mains']) AS h
    ON CONFLICT (user_id, hub_id) DO NOTHING;

    v_token := encode(extensions.gen_random_bytes(32), 'hex');
    INSERT INTO public.app_sessions (token, user_id, expires_at)
    VALUES (v_token, v_uid, NOW() + INTERVAL '30 days');

    RETURN jsonb_build_object(
      'token', v_token,
      'user', jsonb_build_object('id', v_uid, 'phone', v_phone, 'fullName', v_resolved_name)
    );
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_me(p_token TEXT)
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_user JSONB;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RETURN jsonb_build_object('user', NULL);
    END IF;
    SELECT jsonb_build_object('id', id, 'phone', phone, 'fullName', full_name)
    INTO v_user FROM public.users WHERE id = v_uid;
    RETURN jsonb_build_object('user', v_user);
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_logout(p_token TEXT)
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  BEGIN
    DELETE FROM public.app_sessions WHERE token = p_token;
    RETURN jsonb_build_object('message', 'Logged out');
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_get_progress(p_token TEXT)
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_user JSONB;
    v_attempts JSONB;
    v_cached JSONB;
    v_tlp JSONB;
    v_mhlu JSONB;
    v_mhu JSONB;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    SELECT jsonb_build_object('id', id, 'phone', phone, 'fullName', full_name)
    INTO v_user FROM public.users WHERE id = v_uid;

    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'attemptId', a.id,
      'mockTestId', a.mock_test_id,
      'trackId', a.track_id,
      'testNumber', a.test_number,
      'testType', COALESCE(NULLIF(a.test_type, ''), CASE WHEN a.test_number = 0 THEN 'subject' ELSE 'full' END),
      'paperId', COALESCE(a.paper_id, ''),
      'subject', COALESCE(NULLIF(a.subject, ''), CASE WHEN a.test_number = 0 THEN COALESCE(a.subject_breakdown_json->0->>'subject', 'Polity') ELSE 'All Subjects' END),
      'topics', COALESCE(a.topics_json, '[]'::jsonb),
      'language', COALESCE(NULLIF(a.language, ''), 'mr'),
      'difficulty', COALESCE(NULLIF(a.difficulty, ''), 'mixed'),
      'questionCount', a.question_count,
      'totalCorrect', a.total_correct,
      'totalIncorrect', a.total_incorrect,
      'totalUnattempted', a.total_unattempted,
      'finalScore', a.final_score,
      'maxScore', a.max_score,
      'scorePercentage', a.score_percentage,
      'accuracyPercentage', a.accuracy_percentage,
      'passed', (a.passed = 1),
      'unlockedNextTest', a.unlocked_next_test,
      'subjectBreakdown', a.subject_breakdown_json,
      'perQuestionResults', COALESCE(a.per_question_results_json, '[]'::jsonb),
      'timeTakenSeconds', a.time_taken_seconds,
      'submittedAt', to_char(a.submitted_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
      'createdAt', to_char(COALESCE(a.created_at, a.submitted_at) AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
    ) ORDER BY a.id DESC), '[]'::jsonb)
    INTO v_attempts FROM public.test_attempts a WHERE a.user_id = v_uid;

    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'testId', m.id,
      'trackId', m.track_id,
      'testNumber', m.test_number,
      'questionCount', m.question_count,
      'source', m.source
    )), '[]'::jsonb)
    INTO v_cached FROM public.mock_tests m WHERE m.user_id = v_uid;

    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'trackId', track_id,
      'questionCount', question_count,
      'unlockedUpTo', unlocked_up_to
    )), '[]'::jsonb)
    INTO v_tlp FROM public.track_length_progress WHERE user_id = v_uid;

    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'hubId', hub_id,
      'questionCount', question_count,
      'unlocked', (unlocked = 1)
    )), '[]'::jsonb)
    INTO v_mhlu FROM public.mains_hub_length_unlocks WHERE user_id = v_uid;

    SELECT COALESCE(jsonb_agg(jsonb_build_object(
      'hubId', hub_id,
      'unlocked', (unlocked = 1),
      'unlockedAt', CASE WHEN unlocked_at IS NULL THEN NULL ELSE to_char(unlocked_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') END
    )), '[]'::jsonb)
    INTO v_mhu FROM public.mains_hub_unlocks WHERE user_id = v_uid;

    RETURN jsonb_build_object(
      'user', v_user,
      'attempts', v_attempts,
      'cachedTests', v_cached,
      'trackLengthProgress', v_tlp,
      'mainsHubLengthUnlocks', v_mhlu,
      'mainsHubUnlocks', v_mhu
    );
  END;
  $$;

  DROP FUNCTION IF EXISTS public.mpsc_rpc_get_peer_stems(TEXT, TEXT, INTEGER);

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_get_peer_stems(
    p_token TEXT,
    p_track_id TEXT,
    p_test_number INTEGER,
    p_include_own BOOLEAN DEFAULT FALSE
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_stems JSONB;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    SELECT COALESCE(jsonb_agg(DISTINCT elem->'question'->>'en'), '[]'::jsonb)
    INTO v_stems
    FROM public.mock_tests m,
         jsonb_array_elements(m.questions_json) AS elem
    WHERE (COALESCE(p_include_own, FALSE) OR m.user_id <> v_uid)
      AND m.track_id = p_track_id
      AND m.test_number = p_test_number;

    RETURN v_stems;
  END;
  $$;

  DROP FUNCTION IF EXISTS public.mpsc_rpc_start_test(TEXT, TEXT, TEXT, INTEGER, INTEGER, INTEGER, TEXT, JSONB, BOOLEAN);

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_start_test(
    p_token TEXT,
    p_test_id TEXT,
    p_track_id TEXT,
    p_test_number INTEGER,
    p_question_count INTEGER,
    p_duration_minutes INTEGER,
    p_source TEXT,
    p_questions_json JSONB,
    p_force_regenerate BOOLEAN DEFAULT FALSE,
    p_test_type TEXT DEFAULT 'full',
    p_subject TEXT DEFAULT '',
    p_topics_json JSONB DEFAULT '[]'::jsonb,
    p_language TEXT DEFAULT 'mr',
    p_difficulty TEXT DEFAULT 'mixed'
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_lang TEXT;
    v_existing RECORD;
    v_elem JSONB;
    v_stem TEXT;
    v_hash TEXT;
    v_type TEXT;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    v_lang := COALESCE(NULLIF(trim(p_language), ''), 'mr');
    v_type := COALESCE(NULLIF(p_test_type, ''), CASE WHEN p_test_number = 0 THEN 'subject' ELSE 'full' END);

    IF NOT COALESCE(p_force_regenerate, FALSE) AND p_test_number >= 1 AND v_type <> 'lokseva_practice' THEN
      SELECT id, duration_minutes, source, questions_json
      INTO v_existing
      FROM public.mock_tests
      WHERE user_id = v_uid
        AND track_id = p_track_id
        AND test_number = p_test_number
        AND question_count = p_question_count
        AND COALESCE(NULLIF(trim(language), ''), 'mr') = v_lang
      ORDER BY created_at DESC LIMIT 1;

      IF FOUND THEN
        RETURN jsonb_build_object(
          'testId', v_existing.id,
          'trackId', p_track_id,
          'testNumber', p_test_number,
          'questionCount', p_question_count,
          'durationMinutes', v_existing.duration_minutes,
          'source', v_existing.source,
          'cached', TRUE,
          'questions', v_existing.questions_json
        );
      END IF;
    END IF;

    INSERT INTO public.mock_tests (
      id, user_id, track_id, test_number, question_count, language,
      test_type, subject, topics_json, difficulty, paper_id,
      difficulty_tier, duration_minutes, source, questions_json, created_at
    ) VALUES (
      p_test_id, v_uid, p_track_id, p_test_number, p_question_count, v_lang,
      v_type,
      COALESCE(p_subject, ''), COALESCE(p_topics_json, '[]'::jsonb), COALESCE(NULLIF(p_difficulty, ''), 'mixed'),
      CASE WHEN v_type = 'lokseva_practice' THEN COALESCE(p_topics_json->>0, '') ELSE '' END,
      p_test_number, p_duration_minutes, p_source, p_questions_json, NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    -- Record served questions into user_seen_questions ONLY for AI/regular tests, NEVER for fixed Lokseva papers
    IF v_type <> 'lokseva_practice' AND p_questions_json IS NOT NULL AND jsonb_typeof(p_questions_json) = 'array' THEN
      FOR v_elem IN SELECT * FROM jsonb_array_elements(p_questions_json)
      LOOP
        v_stem := lower(regexp_replace(trim(COALESCE(v_elem->'question'->>'en', v_elem->'question'->>'mr', '')), '[[:space:]]+', ' ', 'g'));
        IF v_stem <> '' THEN
          v_hash := md5(v_stem);
          INSERT INTO public.user_seen_questions (
            user_id, question_id, content_hash, normalized_stem, subject, topic, seen_at
          ) VALUES (
            v_uid,
            COALESCE(v_elem->>'id', v_hash),
            v_hash,
            left(v_stem, 500),
            COALESCE(NULLIF(v_elem->>'subject', ''), NULLIF(p_subject, ''), 'Polity'),
            COALESCE(v_elem->>'topic', ''),
            NOW()
          )
          ON CONFLICT (user_id, content_hash) DO NOTHING;
        END IF;
      END LOOP;
    END IF;

    RETURN jsonb_build_object(
      'testId', p_test_id,
      'trackId', p_track_id,
      'testNumber', p_test_number,
      'questionCount', p_question_count,
      'durationMinutes', p_duration_minutes,
      'source', p_source,
      'cached', FALSE,
      'questions', p_questions_json
    );
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_get_test(
    p_token TEXT,
    p_test_id TEXT
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_row RECORD;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    SELECT id, track_id, test_number, question_count, duration_minutes, source, questions_json
    INTO v_row FROM public.mock_tests WHERE id = p_test_id AND user_id = v_uid;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'NOT_FOUND';
    END IF;

    RETURN jsonb_build_object(
      'testId', v_row.id,
      'trackId', v_row.track_id,
      'testNumber', v_row.test_number,
      'questionCount', v_row.question_count,
      'durationMinutes', v_row.duration_minutes,
      'source', v_row.source,
      'cached', TRUE,
      'questions', v_row.questions_json
    );
  END;
  $$;

  DROP FUNCTION IF EXISTS public.mpsc_rpc_submit_attempt(TEXT, TEXT, TEXT, INTEGER, INTEGER, JSONB, INTEGER, INTEGER, INTEGER, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, BOOLEAN, JSONB, INTEGER, TIMESTAMPTZ);

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_submit_attempt(
    p_token TEXT,
    p_mock_test_id TEXT,
    p_track_id TEXT,
    p_test_number INTEGER,
    p_question_count INTEGER,
    p_answers_json JSONB,
    p_total_correct INTEGER,
    p_total_incorrect INTEGER,
    p_total_unattempted INTEGER,
    p_positive_marks DOUBLE PRECISION,
    p_negative_marks DOUBLE PRECISION,
    p_final_score DOUBLE PRECISION,
    p_max_score DOUBLE PRECISION,
    p_score_percentage DOUBLE PRECISION,
    p_accuracy_percentage DOUBLE PRECISION,
    p_passed BOOLEAN,
    p_subject_breakdown_json JSONB,
    p_time_taken_seconds INTEGER,
    p_submitted_at TIMESTAMPTZ DEFAULT NULL,
    p_test_type TEXT DEFAULT NULL,
    p_subject TEXT DEFAULT NULL,
    p_topics_json JSONB DEFAULT NULL,
    p_language TEXT DEFAULT 'mr',
    p_difficulty TEXT DEFAULT 'mixed',
    p_per_question_results_json JSONB DEFAULT '[]'::jsonb
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_ts TIMESTAMP;
    v_attempt_id INTEGER;
    v_resolved_type TEXT;
    v_resolved_subject TEXT;
    v_prev_unlocked INTEGER;
    v_next_target INTEGER;
    v_unlocked_next INTEGER := NULL;
    v_affected INTEGER[];
    v_len INTEGER;
    v_hub_id TEXT := NULL;
    v_prev_hub INTEGER;
    v_unlocked_hub TEXT := NULL;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    v_ts := COALESCE((p_submitted_at AT TIME ZONE 'UTC'), (NOW() AT TIME ZONE 'UTC'));
    v_resolved_type := COALESCE(NULLIF(p_test_type, ''), CASE WHEN p_test_number = 0 THEN 'subject' ELSE 'full' END);
    v_resolved_subject := COALESCE(
      NULLIF(p_subject, ''),
      CASE WHEN p_test_number = 0 THEN COALESCE(p_subject_breakdown_json->0->>'subject', 'Polity') ELSE 'All Subjects' END
    );

    INSERT INTO public.test_attempts (
      user_id, mock_test_id, track_id, test_number, question_count,
      test_type, subject, topics_json, language, difficulty, paper_id,
      answers_json, total_correct, total_incorrect, total_unattempted,
      positive_marks, negative_marks, final_score, max_score,
      score_percentage, accuracy_percentage, passed, unlocked_next_test,
      subject_breakdown_json, per_question_results_json,
      time_taken_seconds, submitted_at, created_at
    ) VALUES (
      v_uid, p_mock_test_id, p_track_id, p_test_number, p_question_count,
      v_resolved_type, v_resolved_subject, COALESCE(p_topics_json, '[]'::jsonb), COALESCE(NULLIF(p_language, ''), 'mr'), COALESCE(NULLIF(p_difficulty, ''), 'mixed'),
      CASE WHEN v_resolved_type = 'lokseva_practice' THEN COALESCE(p_topics_json->>0, '') ELSE '' END,
      p_answers_json, p_total_correct, p_total_incorrect, p_total_unattempted,
      p_positive_marks, p_negative_marks, p_final_score, p_max_score,
      p_score_percentage, p_accuracy_percentage, CASE WHEN p_passed THEN 1 ELSE 0 END, NULL,
      p_subject_breakdown_json, COALESCE(p_per_question_results_json, '[]'::jsonb),
      GREATEST(0, COALESCE(p_time_taken_seconds, 0)), v_ts, v_ts
    )
    RETURNING id INTO v_attempt_id;

    IF p_passed AND p_test_number >= 1 AND v_resolved_type <> 'lokseva_practice' THEN
      v_next_target := LEAST(10, p_test_number + 1);
      SELECT COALESCE(unlocked_up_to, 1) INTO v_prev_unlocked
      FROM public.track_length_progress
      WHERE user_id = v_uid AND track_id = p_track_id AND question_count = p_question_count;

      IF p_test_number < 10 AND v_next_target > COALESCE(v_prev_unlocked, 1) THEN
        v_unlocked_next := v_next_target;
        UPDATE public.test_attempts SET unlocked_next_test = v_unlocked_next WHERE id = v_attempt_id;
      END IF;

      v_affected := CASE
        WHEN p_question_count >= 100 THEN ARRAY[25, 50, 100, 150]
        WHEN p_question_count = 80 THEN ARRAY[25, 50, 80]
        WHEN p_question_count = 50 THEN ARRAY[50]
        ELSE ARRAY[25]
      END;

      FOREACH v_len IN ARRAY v_affected LOOP
        INSERT INTO public.track_length_progress (user_id, track_id, question_count, unlocked_up_to, updated_at)
        VALUES (v_uid, p_track_id, v_len, v_next_target, NOW())
        ON CONFLICT (user_id, track_id, question_count) DO UPDATE SET
          unlocked_up_to = CASE WHEN excluded.unlocked_up_to > track_length_progress.unlocked_up_to THEN excluded.unlocked_up_to ELSE track_length_progress.unlocked_up_to END,
          updated_at = NOW();
      END LOOP;

      INSERT INTO public.track_progress (user_id, track_id, unlocked_up_to, updated_at)
      VALUES (v_uid, p_track_id, v_next_target, NOW())
      ON CONFLICT (user_id, track_id) DO UPDATE SET
        unlocked_up_to = CASE WHEN excluded.unlocked_up_to > track_progress.unlocked_up_to THEN excluded.unlocked_up_to ELSE track_progress.unlocked_up_to END,
        updated_at = NOW();

      IF p_track_id = 'group_c' THEN v_hub_id := 'group_c_mains';
      ELSIF p_track_id = 'group_b' THEN v_hub_id := 'group_b_mains';
      ELSIF p_track_id = 'rajya_seva' THEN v_hub_id := 'rajya_seva_mains';
      ELSIF p_track_id = 'tech_prelims' THEN v_hub_id := 'tech_mains';
      END IF;

      IF v_hub_id IS NOT NULL THEN
        SELECT COALESCE(unlocked, 0) INTO v_prev_hub
        FROM public.mains_hub_length_unlocks
        WHERE user_id = v_uid AND hub_id = v_hub_id AND question_count = p_question_count;

        IF COALESCE(v_prev_hub, 0) <> 1 THEN
          v_unlocked_hub := v_hub_id;
        END IF;

        FOREACH v_len IN ARRAY v_affected LOOP
          INSERT INTO public.mains_hub_length_unlocks (user_id, hub_id, question_count, unlocked, unlocked_by_attempt_id, unlocked_at)
          VALUES (v_uid, v_hub_id, v_len, 1, v_attempt_id, NOW())
          ON CONFLICT (user_id, hub_id, question_count) DO UPDATE SET
            unlocked = 1,
            unlocked_by_attempt_id = COALESCE(mains_hub_length_unlocks.unlocked_by_attempt_id, excluded.unlocked_by_attempt_id),
            unlocked_at = COALESCE(mains_hub_length_unlocks.unlocked_at, excluded.unlocked_at);
        END LOOP;

        INSERT INTO public.mains_hub_unlocks (user_id, hub_id, unlocked, unlocked_by_attempt_id, unlocked_at)
        VALUES (v_uid, v_hub_id, 1, v_attempt_id, NOW())
        ON CONFLICT (user_id, hub_id) DO UPDATE SET
          unlocked = 1,
          unlocked_by_attempt_id = COALESCE(mains_hub_unlocks.unlocked_by_attempt_id, excluded.unlocked_by_attempt_id),
          unlocked_at = COALESCE(mains_hub_unlocks.unlocked_at, excluded.unlocked_at);
      END IF;
    END IF;

    RETURN jsonb_build_object(
      'attemptId', v_attempt_id,
      'testType', v_resolved_type,
      'subject', v_resolved_subject,
      'submittedAt', to_char(v_ts AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
      'unlockedNextTest', v_unlocked_next,
      'unlockedMainsHub', v_unlocked_hub
    );
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_get_attempt(
    p_token TEXT,
    p_attempt_id INTEGER
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_row RECORD;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    SELECT a.*, m.questions_json, m.source
    INTO v_row
    FROM public.test_attempts a
    JOIN public.mock_tests m ON m.id = a.mock_test_id
    WHERE a.id = p_attempt_id AND a.user_id = v_uid;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'NOT_FOUND';
    END IF;

    RETURN jsonb_build_object(
      'attemptId', v_row.id,
      'testId', v_row.mock_test_id,
      'trackId', v_row.track_id,
      'testNumber', v_row.test_number,
      'testType', COALESCE(NULLIF(v_row.test_type, ''), CASE WHEN v_row.test_number = 0 THEN 'subject' ELSE 'full' END),
      'paperId', COALESCE(v_row.paper_id, ''),
      'subject', COALESCE(v_row.subject, ''),
      'questionCount', v_row.question_count,
      'source', v_row.source,
      'answers', v_row.answers_json,
      'questions', v_row.questions_json,
      'totalCorrect', v_row.total_correct,
      'totalIncorrect', v_row.total_incorrect,
      'totalUnattempted', v_row.total_unattempted,
      'positiveMarks', v_row.positive_marks,
      'negativeMarks', v_row.negative_marks,
      'finalScore', v_row.final_score,
      'maxScore', v_row.max_score,
      'scorePercentage', v_row.score_percentage,
      'accuracyPercentage', v_row.accuracy_percentage,
      'passed', (v_row.passed = 1),
      'unlockedNextTest', v_row.unlocked_next_test,
      'subjectBreakdown', v_row.subject_breakdown_json,
      'timeTakenSeconds', v_row.time_taken_seconds,
      'submittedAt', to_char(v_row.submitted_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
    );
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_trick_subject_id(p_subject TEXT)
  RETURNS TEXT
  LANGUAGE plpgsql
  IMMUTABLE
  AS $$
  BEGIN
    RETURN CASE p_subject
      WHEN 'Maths & Reasoning' THEN 'maths_reasoning'
      WHEN 'maths_reasoning' THEN 'maths_reasoning'
      WHEN 'Marathi' THEN 'marathi_grammar'
      WHEN 'marathi_grammar' THEN 'marathi_grammar'
      WHEN 'English' THEN 'english_grammar'
      WHEN 'english_grammar' THEN 'english_grammar'
      WHEN 'Geography' THEN 'geography'
      WHEN 'geography' THEN 'geography'
      WHEN 'History' THEN 'history'
      WHEN 'history' THEN 'history'
      WHEN 'Polity' THEN 'polity'
      WHEN 'polity' THEN 'polity'
      WHEN 'Economics' THEN 'economics'
      WHEN 'economics' THEN 'economics'
      WHEN 'Science' THEN 'science'
      WHEN 'science' THEN 'science'
      ELSE 'polity'
    END;
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_tricks_get(p_token TEXT)
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_pdf_tricks JSONB;
    v_ai_tricks JSONB;
    v_tricks JSONB;
    v_bookmarks JSONB;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    SELECT COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', 'ct-' || c.id::text,
          'subjectId', public.mpsc_trick_subject_id(c.subject),
          'subject', c.subject,
          'title', jsonb_build_object('mr', c.title_mr, 'en', c.title_en),
          'tags', jsonb_build_array('pdf-import', lower(c.subject)),
          'trick', jsonb_build_object('mr', c.trick_mr, 'en', c.trick_en),
          'example', jsonb_build_object('mr', c.example_mr, 'en', c.example_en),
          'howMpscAsks', jsonb_build_object('mr', c.mpsc_pattern_mr, 'en', c.mpsc_pattern_en),
          'trapAlert', jsonb_build_object('mr', c.trap_alert_mr, 'en', c.trap_alert_en),
          'source', 'pdf_import',
          'createdAt', to_char(c.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
        )
        ORDER BY c.id DESC
      ),
      '[]'::jsonb
    )
    INTO v_pdf_tricks
    FROM public.custom_tricks c
    WHERE c.user_id = v_uid;

    SELECT COALESCE(jsonb_agg(trick_json ORDER BY id DESC), '[]'::jsonb)
    INTO v_ai_tricks FROM public.user_custom_tricks WHERE user_id = v_uid;

    v_tricks := v_pdf_tricks || v_ai_tricks;

    SELECT COALESCE(jsonb_agg(trick_id), '[]'::jsonb)
    INTO v_bookmarks FROM public.user_trick_bookmarks WHERE user_id = v_uid;

    RETURN jsonb_build_object('customTricks', v_tricks, 'bookmarkIds', v_bookmarks);
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_tricks_bookmark(
    p_token TEXT,
    p_trick_id TEXT,
    p_bookmarked BOOLEAN DEFAULT NULL
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_exists BOOLEAN;
    v_target BOOLEAN;
    v_bookmarks JSONB;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN
      RAISE EXCEPTION 'UNAUTHORIZED';
    END IF;

    SELECT EXISTS(
      SELECT 1 FROM public.user_trick_bookmarks WHERE user_id = v_uid AND trick_id = p_trick_id
    ) INTO v_exists;

    v_target := COALESCE(p_bookmarked, NOT v_exists);

    IF v_target AND NOT v_exists THEN
      INSERT INTO public.user_trick_bookmarks (user_id, trick_id, created_at)
      VALUES (v_uid, p_trick_id, NOW())
      ON CONFLICT (user_id, trick_id) DO NOTHING;
    ELSIF NOT v_target AND v_exists THEN
      DELETE FROM public.user_trick_bookmarks WHERE user_id = v_uid AND trick_id = p_trick_id;
    END IF;

    SELECT COALESCE(jsonb_agg(trick_id), '[]'::jsonb)
    INTO v_bookmarks FROM public.user_trick_bookmarks WHERE user_id = v_uid;

    RETURN jsonb_build_object('trickId', p_trick_id, 'bookmarked', v_target, 'bookmarkIds', v_bookmarks);
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_tricks_save(
    p_token TEXT,
    p_trick_id TEXT,
    p_subject_id TEXT,
    p_topic TEXT,
    p_trick_json JSONB,
    p_source TEXT
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE v_uid INTEGER;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;

    INSERT INTO public.user_custom_tricks (user_id, trick_id, subject_id, topic, trick_json, source, created_at)
    VALUES (v_uid, p_trick_id, p_subject_id, p_topic, p_trick_json, p_source, NOW())
    ON CONFLICT (user_id, trick_id) DO UPDATE SET
      subject_id = excluded.subject_id,
      topic = excluded.topic,
      trick_json = excluded.trick_json,
      source = excluded.source;

    RETURN jsonb_build_object('saved', TRUE);
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_custom_tricks_bulk_save(
    p_token TEXT,
    p_cards JSONB
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_elem JSONB;
    v_row RECORD;
    v_saved JSONB := '[]'::jsonb;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;

    IF p_cards IS NULL OR jsonb_typeof(p_cards) <> 'array' THEN
      RETURN jsonb_build_object('savedTricks', '[]'::jsonb, 'insertedCount', 0);
    END IF;

    FOR v_elem IN SELECT * FROM jsonb_array_elements(p_cards)
    LOOP
      INSERT INTO public.custom_tricks (
        user_id, subject, title_mr, title_en, trick_mr, trick_en,
        example_mr, example_en, mpsc_pattern_mr, mpsc_pattern_en,
        trap_alert_mr, trap_alert_en, created_at
      ) VALUES (
        v_uid,
        COALESCE(NULLIF(trim(v_elem->>'subject'), ''), 'Polity'),
        COALESCE(v_elem->>'title_mr', ''),
        COALESCE(v_elem->>'title_en', ''),
        COALESCE(v_elem->>'trick_mr', ''),
        COALESCE(v_elem->>'trick_en', ''),
        COALESCE(v_elem->>'example_mr', ''),
        COALESCE(v_elem->>'example_en', ''),
        COALESCE(v_elem->>'mpsc_pattern_mr', ''),
        COALESCE(v_elem->>'mpsc_pattern_en', ''),
        COALESCE(v_elem->>'trap_alert_mr', ''),
        COALESCE(v_elem->>'trap_alert_en', ''),
        NOW()
      )
      RETURNING * INTO v_row;

      v_saved := v_saved || jsonb_build_array(
        jsonb_build_object(
          'id', 'ct-' || v_row.id::text,
          'subjectId', public.mpsc_trick_subject_id(v_row.subject),
          'subject', v_row.subject,
          'title', jsonb_build_object('mr', v_row.title_mr, 'en', v_row.title_en),
          'tags', jsonb_build_array('pdf-import', lower(v_row.subject)),
          'trick', jsonb_build_object('mr', v_row.trick_mr, 'en', v_row.trick_en),
          'example', jsonb_build_object('mr', v_row.example_mr, 'en', v_row.example_en),
          'howMpscAsks', jsonb_build_object('mr', v_row.mpsc_pattern_mr, 'en', v_row.mpsc_pattern_en),
          'trapAlert', jsonb_build_object('mr', v_row.trap_alert_mr, 'en', v_row.trap_alert_en),
          'source', 'pdf_import',
          'createdAt', to_char(v_row.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
        )
      );
    END LOOP;

    RETURN jsonb_build_object(
      'savedTricks', v_saved,
      'insertedCount', jsonb_array_length(v_saved)
    );
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_tricks_delete(p_token TEXT, p_trick_id TEXT)
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE v_uid INTEGER;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;
    DELETE FROM public.custom_tricks
    WHERE user_id = v_uid
      AND (('ct-' || id::text) = p_trick_id OR id::text = p_trick_id);
    DELETE FROM public.user_custom_tricks WHERE user_id = v_uid AND trick_id = p_trick_id;
    DELETE FROM public.user_trick_bookmarks WHERE user_id = v_uid AND trick_id = p_trick_id;
    RETURN jsonb_build_object('deleted', TRUE, 'trickId', p_trick_id);
  END;
  $$;

  DROP FUNCTION IF EXISTS public.mpsc_rpc_get_unseen_bank_questions(TEXT, TEXT, INTEGER);

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_get_unseen_bank_questions(
    p_token TEXT,
    p_subject TEXT,
    p_limit INTEGER DEFAULT 120,
    p_language TEXT DEFAULT 'mr'
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_clean TEXT;
    v_lang TEXT;
    v_aliases TEXT[];
    v_questions JSONB;
    v_seen_hashes JSONB;
    v_seen_stems JSONB;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;

    v_lang := COALESCE(NULLIF(trim(p_language), ''), 'mr');
    v_clean := lower(trim(COALESCE(p_subject, '')));
    v_aliases := CASE
      WHEN v_clean IN ('economics', 'economy', 'indian economy') THEN ARRAY['economics', 'economy', 'indian economy']
      WHEN v_clean IN ('math & reasoning', 'maths and reasoning', 'maths & reasoning', 'reasoning & quantitative aptitude') THEN ARRAY['math & reasoning', 'maths and reasoning', 'maths & reasoning', 'reasoning & quantitative aptitude', 'quantitative aptitude']
      WHEN v_clean IN ('general science', 'science') THEN ARRAY['general science', 'science']
      WHEN v_clean IN ('polity', 'indian polity', 'polity & governance') THEN ARRAY['polity', 'indian polity', 'polity & governance']
      ELSE ARRAY[v_clean]
    END;

    SELECT COALESCE(jsonb_agg(q_obj), '[]'::jsonb)
    INTO v_questions
    FROM (
      SELECT jsonb_build_object(
        'id', qb.id,
        'subject', qb.subject,
        'subSubject', qb.sub_subject,
        'topic', qb.topic,
        'questionType', qb.question_type,
        'question', jsonb_build_object('en', qb.question_en, 'mr', qb.question_mr),
        'options', jsonb_build_object('en', qb.options_en_json, 'mr', qb.options_mr_json),
        'correctOptionIndex', qb.correct_option_index,
        'explanation', jsonb_build_object('en', qb.explanation_en, 'mr', qb.explanation_mr),
        'difficulty', qb.difficulty,
        'source', qb.source,
        'sourceFile', qb.source_file,
        'sourcePage', qb.source_page,
        'verificationStatus', qb.verification_status,
        'mathVerifiedByCode', (qb.math_verified_by_code = 1),
        'language', COALESCE(NULLIF(trim(qb.language), ''), 'mr'),
        'contentHash', md5(lower(regexp_replace(trim(qb.question_en), '[[:space:]]+', ' ', 'g')))
      ) AS q_obj
      FROM public.question_bank qb
      WHERE qb.is_active = 1
        AND lower(qb.subject) = ANY(v_aliases)
        AND (COALESCE(NULLIF(trim(qb.language), ''), 'mr') = v_lang OR qb.language = '')
        AND NOT EXISTS (
          SELECT 1 FROM public.user_seen_questions us
          WHERE us.user_id = v_uid
            AND (
              us.content_hash = md5(lower(regexp_replace(trim(qb.question_en), '[[:space:]]+', ' ', 'g')))
              OR us.question_id = qb.id
            )
        )
      ORDER BY (CASE WHEN qb.language = v_lang THEN 0 ELSE 1 END), qb.verified_by_second_ai DESC, qb.created_at DESC
      LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 120), 250))
    ) sub;

    SELECT COALESCE(jsonb_agg(content_hash), '[]'::jsonb),
           COALESCE(jsonb_agg(normalized_stem), '[]'::jsonb)
    INTO v_seen_hashes, v_seen_stems
    FROM (
      SELECT content_hash, normalized_stem
      FROM public.user_seen_questions
      WHERE user_id = v_uid AND lower(subject) = ANY(v_aliases)
      ORDER BY seen_at DESC
      LIMIT 300
    ) s;

    RETURN jsonb_build_object(
      'questions', v_questions,
      'seenHashes', v_seen_hashes,
      'seenStems', v_seen_stems
    );
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_reset_seen_questions(
    p_token TEXT,
    p_subject TEXT DEFAULT NULL
  )
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_deleted INTEGER;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;

    IF p_subject IS NULL OR trim(p_subject) = '' THEN
      DELETE FROM public.user_seen_questions WHERE user_id = v_uid;
    ELSE
      DELETE FROM public.user_seen_questions
      WHERE user_id = v_uid AND lower(subject) = lower(trim(p_subject));
    END IF;
    GET DIAGNOSTICS v_deleted = ROW_COUNT;

    RETURN jsonb_build_object('deletedCount', v_deleted, 'subject', p_subject);
  END;
  $$;

  UPDATE public.users
  SET full_name = 'Kartik Sangle'
  WHERE phone = '+917350170707';

  UPDATE public.users
  SET full_name = 'Yash Gangurde'
  WHERE phone = '+918767839834';

  GRANT EXECUTE ON FUNCTION public.mpsc_normalize_phone(TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_login(TEXT, TEXT, TEXT, BOOLEAN) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_me(TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_logout(TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_get_progress(TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_get_peer_stems(TEXT, TEXT, INTEGER, BOOLEAN) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_start_test(TEXT, TEXT, TEXT, INTEGER, INTEGER, INTEGER, TEXT, JSONB, BOOLEAN, TEXT, TEXT, JSONB, TEXT, TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_get_test(TEXT, TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_submit_attempt(TEXT, TEXT, TEXT, INTEGER, INTEGER, JSONB, INTEGER, INTEGER, INTEGER, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, DOUBLE PRECISION, BOOLEAN, JSONB, INTEGER, TIMESTAMPTZ, TEXT, TEXT, JSONB, TEXT, TEXT, JSONB) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_get_attempt(TEXT, INTEGER) TO anon, authenticated;
  CREATE OR REPLACE FUNCTION public.mpsc_rpc_get_lokseva_visibility(p_token TEXT)
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_phone TEXT;
    v_vis TEXT;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;
    SELECT phone INTO v_phone FROM public.users WHERE id = v_uid;
    SELECT value INTO v_vis FROM public.app_settings WHERE key = 'lokseva_visibility';
    v_vis := COALESCE(NULLIF(v_vis, ''), 'private');
    RETURN jsonb_build_object(
      'visibility', CASE WHEN v_vis = 'public' THEN 'public' ELSE 'private' END,
      'canEdit', (v_phone = '+917350170707'),
      'canAccess', (v_vis = 'public' OR v_phone = '+917350170707')
    );
  END;
  $$;

  CREATE OR REPLACE FUNCTION public.mpsc_rpc_set_lokseva_visibility(p_token TEXT, p_visibility TEXT)
  RETURNS JSONB
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public, extensions
  AS $$
  DECLARE
    v_uid INTEGER;
    v_phone TEXT;
    v_vis TEXT;
  BEGIN
    v_uid := public.mpsc_session_user_id(p_token);
    IF v_uid IS NULL THEN RAISE EXCEPTION 'UNAUTHORIZED'; END IF;
    SELECT phone INTO v_phone FROM public.users WHERE id = v_uid;
    IF v_phone <> '+917350170707' THEN
      RAISE EXCEPTION 'OWNER_ONLY';
    END IF;
    v_vis := CASE WHEN lower(trim(COALESCE(p_visibility, ''))) = 'public' THEN 'public' ELSE 'private' END;
    INSERT INTO public.app_settings (key, value, updated_at)
    VALUES ('lokseva_visibility', v_vis, NOW())
    ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = NOW();
    RETURN jsonb_build_object('visibility', v_vis, 'canEdit', TRUE, 'canAccess', TRUE);
  END;
  $$;

  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_get_unseen_bank_questions(TEXT, TEXT, INTEGER, TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_reset_seen_questions(TEXT, TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_get_lokseva_visibility(TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_set_lokseva_visibility(TEXT, TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_tricks_get(TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_tricks_bookmark(TEXT, TEXT, BOOLEAN) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_tricks_save(TEXT, TEXT, TEXT, TEXT, JSONB, TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_tricks_delete(TEXT, TEXT) TO anon, authenticated;
  GRANT EXECUTE ON FUNCTION public.mpsc_rpc_custom_tricks_bulk_save(TEXT, JSONB) TO anon, authenticated;
`;

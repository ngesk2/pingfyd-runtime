-- Run as the freeze table owner with search_path set to the target schema.
-- Use distinct non-owner, non-superuser roles with no inherited writer rights.
BEGIN;
REVOKE ALL ON replay_artifacts, lineage_edges, replay_events FROM PUBLIC, lab_writer, commit_writer;
REVOKE ALL ON SEQUENCE lineage_edges_id_seq FROM PUBLIC, lab_writer, commit_writer;
GRANT SELECT, INSERT ON replay_artifacts, lineage_edges, replay_events TO commit_writer;
-- SHARE ROW EXCLUSIVE requires UPDATE or DELETE on the table.
GRANT UPDATE ON lineage_edges TO commit_writer;
GRANT USAGE ON SEQUENCE lineage_edges_id_seq TO commit_writer;
DO $$
DECLARE rel text;
BEGIN
  FOREACH rel IN ARRAY ARRAY['replay_artifacts','lineage_edges','replay_events'] LOOP
    IF has_table_privilege('lab_writer', rel, 'INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER')
       OR has_any_column_privilege('lab_writer', rel, 'INSERT, UPDATE')
       OR pg_has_role('lab_writer', 'commit_writer', 'MEMBER') THEN
      RAISE EXCEPTION 'Lab retains write access to %', rel;
    END IF;
  END LOOP;
END $$;
COMMIT;

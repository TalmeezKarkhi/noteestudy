-- Allow notes to exist without a subject or lesson (users can organize later)
ALTER TABLE notes ALTER COLUMN subject_id DROP NOT NULL;
ALTER TABLE notes ALTER COLUMN lesson_id DROP NOT NULL;
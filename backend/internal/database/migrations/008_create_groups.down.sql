DROP INDEX IF EXISTS idx_posts_group;
ALTER TABLE posts DROP COLUMN group_id;
DROP INDEX IF EXISTS idx_group_members_user;
DROP TABLE IF EXISTS group_members;
DROP TABLE IF EXISTS groups;

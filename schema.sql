CREATE TABLE IF NOT EXISTS workspaces(org text PRIMARY KEY, version int NOT NULL DEFAULT 0, data jsonb);
CREATE TABLE IF NOT EXISTS members(email text PRIMARY KEY, org text REFERENCES workspaces, role text NOT NULL CHECK(role IN ('owner','admin','operator','reader')));
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspaces FORCE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE members FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS own_login ON members;
CREATE POLICY own_login ON members FOR SELECT USING (email=current_setting('app.email',true));
DROP POLICY IF EXISTS tenant ON workspaces;
CREATE POLICY tenant ON workspaces USING (EXISTS(SELECT FROM members m WHERE m.email=current_setting('app.email',true) AND m.org=workspaces.org)) WITH CHECK(EXISTS(SELECT FROM members m WHERE m.email=current_setting('app.email',true) AND m.org=workspaces.org AND role<>'reader'));
CREATE TABLE IF NOT EXISTS proofs(
 id uuid PRIMARY KEY, org text NOT NULL REFERENCES workspaces, actor text NOT NULL,
 created timestamptz DEFAULT now(), content bytea NOT NULL CHECK(octet_length(content) <= 2097152)
);
ALTER TABLE proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE proofs FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS proof_read ON proofs;
CREATE POLICY proof_read ON proofs FOR SELECT USING (EXISTS (SELECT FROM members m WHERE m.org=proofs.org AND m.email=current_setting('app.email',true)));
DROP POLICY IF EXISTS proof_add ON proofs;
CREATE POLICY proof_add ON proofs FOR INSERT WITH CHECK (actor=current_setting('app.email',true) AND EXISTS (SELECT FROM members m WHERE m.org=proofs.org AND m.email=actor AND m.role IN ('admin','owner')));

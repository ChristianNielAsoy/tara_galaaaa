-- Gala — Phase 4g: widen barkada_members DELETE policy to allow creator-kick
-- Depends on: 002_tables.sql (barkadas, barkada_members), 003_policies.sql.
--
-- Prior policy only allowed `profile_id = auth.uid()`, i.e. a user removing
-- themselves. That meant `useBarkadas.removeMember` silently failed when a
-- creator tried to kick someone else. This widens it so the barkada creator
-- can remove any member in their barkada. Co-organizer-style roles aren't a
-- thing on barkadas yet — only creator + members — so no extra condition.

DROP POLICY IF EXISTS "barkada_members_delete" ON barkada_members;

CREATE POLICY "barkada_members_delete" ON barkada_members FOR DELETE
  USING (
    profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.barkadas b
      WHERE b.id = barkada_id AND b.created_by = auth.uid()
    )
  );

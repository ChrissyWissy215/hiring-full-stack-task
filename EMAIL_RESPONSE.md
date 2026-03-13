# RE: URGENT - Enterprise deal needs multi-tenant by Friday

**To:** Marcus Webb (Senior Product Manager)

---

Hi Marcus,

Thanks for looping us in, and congrats on the conversation — a $2M ARR opportunity is significant and worth taking seriously. I want to give you an honest engineering perspective so we can set expectations with the prospect correctly and not put the deal *or* the relationship at risk.

## The honest assessment

Our current architecture has **none** of the foundational pieces for multi-tenancy. There is no tenant or organization model, no data isolation, no RBAC, no SSO, and authentication today is a placeholder (a header-based user ID — not even JWT). The database schema is flat: users and notifications sit in global tables with no scoping.

Building production-grade multi-tenancy with the full list of requirements — data isolation, custom subdomains, SAML 2.0 SSO, per-tenant branding, RBAC, and audit logging — is a **4–8 week effort** for a small team, assuming we want something we'd actually stand behind in a security review. Attempting to deliver all of it by Friday would produce a fragile demo that any competent compliance team would see through, which could damage credibility more than it builds it.

## What I'd propose instead

Rather than rushing a hollow demo, I'd suggest we split this into two tracks:

### Track 1: Friday demo (3–4 days) — scoped, honest, impressive

Build a **focused vertical slice** that demonstrates we understand the problem and have a credible path. Specifically:

1. **Tenant data model & isolation** — Add `Organization` and `Membership` models to the schema, scope all queries through a tenant context middleware, and seed two demo tenants with isolated data. This is the architectural foundation everything else depends on.

2. **Subdomain-based tenant resolution** — Middleware that resolves `tenant1.localhost` / `tenant2.localhost` to the correct tenant context. Simple to demo, and it proves the routing model works.

3. **Basic RBAC** — A `role` field on the membership (admin / member) with a guard middleware. Enough to show the access control model.

4. **Per-tenant branding** — A `branding` JSON column on the organization (logo URL, primary color, app name) that the frontend reads and applies. Visually compelling in a demo.

5. **Audit log table** — Log controller-level actions (who did what, when, in which tenant). The table and a simple viewer. This is straightforward and checks a compliance box.

What we'd **explicitly defer** from the demo and explain as "Phase 2":

- **SAML 2.0 SSO** — This alone is a 1–2 week integration (IdP metadata exchange, assertion parsing, session management, SP-initiated vs IdP-initiated flows). We can show a slide on the planned integration approach using a library like `@node-saml/node-saml` or a managed service like WorkOS/Auth0.
- **Row-level security / schema-per-tenant isolation** — The demo would use application-level tenant scoping (a `WHERE organizationId = ?` approach). We can discuss the roadmap to RLS or schema isolation for their compliance review.
- **Production auth** — Our current auth is a dev placeholder. We'd replace it with proper JWT/session-based auth as part of the full build, but for the demo the tenant resolution and RBAC middleware tell the real story.

### Track 2: Full build (4–8 weeks post-demo)

If the demo lands well:

| Week | Milestone |
|------|-----------|
| 1–2 | Replace auth with proper JWT + session management; integrate SAML 2.0 SSO via WorkOS or direct integration |
| 2–3 | Database-level isolation (RLS policies or schema-per-tenant, depending on their compliance requirements) |
| 3–4 | Tenant admin portal (user management, branding config, SSO settings) |
| 4–6 | Comprehensive audit logging (structured events, export, retention policies) |
| 6–8 | Penetration testing, compliance documentation, tenant provisioning automation |

## Assumptions I'm making

- We can get a **short call with their technical/compliance team** before Friday to understand which requirements are hard blockers vs. nice-to-haves. "Data isolation" means very different things to different compliance teams.
- The Friday demo is a **proof of architecture**, not a production deployment. Their team understands we're demonstrating approach and capability.
- We have the team bandwidth to dedicate 2–3 engineers to this through Friday. The demo scope above is tight but doable with focus.
- We can use their actual tenant names/branding in the demo data for maximum impact.

## My concern

If we present a full-featured demo on Friday that's held together with duct tape, their compliance team *will* find the gaps during technical due diligence — and the gap between what we showed and what actually exists will be a trust problem. If we present a focused demo with a credible roadmap and honest timelines, we look like a team they can trust with their data.

Enterprise buyers at this level have seen plenty of rushed demos. What they haven't seen enough of is a vendor who's transparent about where they are and has a clear plan for where they're going.

## Next steps

1. **Today** — Can you confirm the demo format? (Live walkthrough? Their engineers poking around? Slide deck + demo?) This changes the scope significantly.
2. **Today** — Can we get 30 minutes with their technical contact to clarify the hard requirements?
3. **Tomorrow EOD** — I'll have the tenant data model and subdomain routing working.
4. **Thursday EOD** — RBAC, branding, and audit log viewer complete.
5. **Friday morning** — Dry run of the demo with you.

Happy to jump on a call today to align on this. I know this isn't the "yes, we'll have everything by Friday" answer, but I think it's the one that actually closes the deal.

Best,
Christine

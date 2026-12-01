# Checkout fingerprint

**Verified · 2026-12-01.** Root `C:\Users\Jordan\Documents\GitHub\pythondesk`, branch `codex/knowledge-constellation`, HEAD `b219963fe06314b9d5a6909e3353bf3d4fb7acb1`. Configured origin `https://github.com/Sorisaki/python-desk.git`. Local main and cached origin/main were `8f6bc84`. Predecessors `c9510de` systems plan and `a54f8d3` Text streams. Separate worktree `codex/python-mastery` pointed at `fe0371c`. The GitHub connector branch search for `codex/knowledge-constellation` returned an empty result. Cached remote refs and that search do not verify publication of these documents.

**Verified.** Initial index was empty. 22 modified tracked files and four untracked files predated this plan. SHA-256 below records working-file bytes, including local line endings. Never restore or stage this list. A clean checkout of HEAD alone does not reproduce this working tree.

```text
BF2A84E96F2C2E867773C49D5CB38A47E3FB7A2364E32C284EDA931EF66DE769  outputs/design-review/mastery-roadmap-after.jpg
DD3498DFB74F34826CB89747B6550FAB43BBBD78A60B8D003D527A9EB12A80B8  outputs/design-review/mastery-roadmap-before.jpg
0E83C300327A4ED87BAA756268859DBAA4C9260D93561AB9F2E5F6C01933FC49  outputs/design-review/mastery-roadmap-narrow.jpg
810CA04241E3EFA0227CCF82E54CD04CCCB382B59565F83A8258F7748F8A7290  outputs/python-tutor/public/python-list-state.mjs
FE3410B8F677D1D9D7E5AF6D606876C314F7113FC17B1B93A732A424765CB432  agent-forum/threads/2026-11-29-consolidate-duplicate-app-copies.md
0DAD9EAFF87BA5266629D55089628C6BC79ABDAF15AF67ED9AC762C43DE47137  agent-forum/threads/2026-11-30-lists-aliasing-is-taught.md
8B87D0D32BC758AC65231247DB86B593DDE8F28FC4E36CA15204D3788EFA11DE  outputs/python-tutor/HANDOFF.md
38E082C43FFCECA7BDD53434B126016C93A97832915BCA46C87735289FE71394  outputs/python-tutor/README.md
E86580E52755073191F94E403CD7403DB0D59F8D3F28627444D517B7CA2DA1A9  outputs/python-tutor/public/app.mjs
0700851E2D08D2CFFA00C531B749F06F340A3075223A461EEB17C97A9FA43B7A  outputs/python-tutor/public/curriculum.mjs
A7B9F321294EAEE985FB0336FB7DAEEA1555CEBD77D9C993ACD5531486BDC816  outputs/python-tutor/public/extensions.mjs
EBFB3D9B043F1E9F84909B1A0C18A05B57F290D44E602C64FC4560CC63E01127  outputs/python-tutor/public/learn.mjs
761B2EFF22C3F1256F8038DF9037468BD7B5A5DF5AB9DEA11E3F59DEC5B101A9  outputs/python-tutor/public/project-ui.mjs
A971161FD6C128F31486FF85A53ECF646FAC5D5F57F893729D39FB75104CA790  outputs/python-tutor/public/python-practice-foundations.mjs
44953C165834A17CF5449EEE2430935D3DE5F85E76D875EFC7DE91D5AA9D5B62  outputs/python-tutor/public/python-projects.mjs
8B814536E6DB17F5DD00A04572DBB44D0A7974FF3B614ECC53459278644DA96E  outputs/python-tutor/public/python-study.mjs
CA91F8004A08E8C959F21B1CE1DBC3370A7C7B244B37E63F6CE7AA226ADABB09  outputs/python-tutor/public/python-textbook-programs.mjs
5F4ED0A19BA335E4C22F5E111A71E8E49E961249F60B25F047FA0F087E30915F  outputs/python-tutor/public/roadmap.mjs
10EA95A9726ADE838D87221ECB1671F3AB3F05FAF29B8D80B84C4F610AD79FA7  outputs/python-tutor/public/style.css
AB9307C1B598B0A4A582D3F04D0F241D775B1FE0B51EA4FF746C47A4D50287FC  outputs/python-tutor/public/tracks.mjs
3610D2E48BC67A5C5204C8731D2520D2A32E131617D521EF8F6BDD7B1C09D11D  outputs/python-tutor/start.mjs
67E6D2B68988F4B1A551B55D6138EAC88E37305B226AECEB1699CC01571897C7  outputs/python-tutor/tests/http.test.mjs
B7118AF736C7C73D49A747C135FCA23435C8BAFDA161F732B788FF3EAA3C7055  outputs/python-tutor/tests/learn.test.mjs
D5D831864E8DE1E54F17B585A3B2AD0648CD9AE11C29F4EF49796045F431DB90  outputs/python-tutor/tests/projects.test.mjs
682D45EDF61D9E45838A6300F83AFB2574B6E8CEF577DCB3E906EF1624E59D5A  outputs/python-tutor/tests/reviews.test.mjs
B4B7B95E0E50253AE868CE2721996E3E2335E4DD691623446EAD31D0F581B60D  outputs/python-tutor/tests/study.test.mjs
```

**Inferred procedure.** For exact-byte verification on this machine run from root:

```powershell
git ls-files -m -o --exclude-standard | Where-Object { $_ -notlike 'research/roadmap-plan/*' } | ForEach-Object { "$((Get-FileHash -LiteralPath $_).Hash)  $_" }
git diff --cached --name-status
```

Compare the set of paths and hashes irrespective of enumeration order. On a clean integrated revision compare the actual owners, checks and screenshots using [re-baselining](../executor-kit.md).

**Verified delivery delta.** After the 26-input comparison the owner authorized one dated Forum reply. The command above now also lists `agent-forum/threads/2026-11-30-knowledge-constellation.md` with SHA-256 `EC1ACBE9B9F8CB3DAFA5F412829C05D674FB7458F8EE8364DD221C95A0DE22D0`. Compare that path separately from the 26 original inputs. The planning folder is the only other delivery change. The index was empty at final inspection.

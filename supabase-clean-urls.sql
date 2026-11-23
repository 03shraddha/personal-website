-- One-time cleanup: remove tracking tags (utm_*, share ids, Substack referral codes) from content_entries links.
-- A row only changes if its link still matches the old value. Safe to rerun.
BEGIN;
UPDATE public.content_entries SET url = 'https://www.conspicuouscognition.com/p/the-harder-it-is-to-find-the-truth' WHERE id = 1 AND url = 'https://www.conspicuouscognition.com/p/the-harder-it-is-to-find-the-truth?r=8nzw3&utm_medium=ios&triedRedirect=true';
UPDATE public.content_entries SET url = 'https://ratsfromrocks.substack.com/p/mother' WHERE id = 17 AND url = 'https://ratsfromrocks.substack.com/p/mother?utm_source=substack&utm_campaign=post_embed&utm_medium=web';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/thinkingincentives/p/the-politics-of-height-in-indian' WHERE id = 47 AND url = 'https://open.substack.com/pub/thinkingincentives/p/the-politics-of-height-in-indian?utm_campaign=post-expanded-share&utm_medium=web';
UPDATE public.content_entries SET url = 'https://www.wired.com/story/inside-the-gay-tech-mafia/' WHERE id = 57 AND url = 'https://www.wired.com/story/inside-the-gay-tech-mafia/?utm_brand=wired&utm_social-type=owned&utm_source=twitter&utm_medium=social&utm_campaign=aud-dev';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/srajagopalan/p/indias-ai-wedding-buffet-generous' WHERE id = 58 AND url = 'https://open.substack.com/pub/srajagopalan/p/indias-ai-wedding-buffet-generous?utm_campaign=post-expanded-share&utm_medium=web';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/catherineshannon/p/pop-enters-its-wife-era' WHERE id = 60 AND url = 'https://open.substack.com/pub/catherineshannon/p/pop-enters-its-wife-era?r=8nzw3&utm_campaign=post&utm_medium=web';
UPDATE public.content_entries SET url = 'https://www.youtube.com/watch?v=XJBkRKTUF34&t=3930s' WHERE id = 64 AND url = 'https://www.youtube.com/watch?v=XJBkRKTUF34&t=3930s&pp=0gcJCaIKAYcqIYzv';
UPDATE public.content_entries SET url = 'https://youtu.be/TL527yTpxlk' WHERE id = 72 AND url = 'https://youtu.be/TL527yTpxlk?si=t_heqSH51SBfrfqS';
UPDATE public.content_entries SET url = 'https://x.com/FU_joehudson/status/2032526118876754287' WHERE id = 78 AND url = 'https://x.com/FU_joehudson/status/2032526118876754287?s=20';
UPDATE public.content_entries SET url = 'https://hackernoon.com/what-is-agentic-testing' WHERE id = 92 AND url = 'https://hackernoon.com/what-is-agentic-testing?twclid=26g8bvvjxiv3xpb4iyl1ma17fw';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/freesystems/p/building-political-superintelligence' WHERE id = 100 AND url = 'https://open.substack.com/pub/freesystems/p/building-political-superintelligence?r=8nzw3&utm_medium=ios';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/ethanding/p/every-company-has-the-same-hiring' WHERE id = 117 AND url = 'https://open.substack.com/pub/ethanding/p/every-company-has-the-same-hiring?r=8nzw3&utm_campaign=post&utm_medium=web';
UPDATE public.content_entries SET url = 'https://youtu.be/Hrbq66XqtCo' WHERE id = 119 AND url = 'https://youtu.be/Hrbq66XqtCo?si=8ujMy1fRfqLZ_Qz3';
UPDATE public.content_entries SET url = 'https://alexzhang13.github.io/blog/2026/mgh/' WHERE id = 124 AND url = 'https://alexzhang13.github.io/blog/2026/mgh/?utm_source=chatgpt.com';
UPDATE public.content_entries SET url = 'https://youtu.be/EG34nT4-cYM' WHERE id = 127 AND url = 'https://youtu.be/EG34nT4-cYM?si=A0qPGveaEjuOfchk';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/sashachapin/p/practice-nothing-the-most-profound' WHERE id = 140 AND url = 'https://open.substack.com/pub/sashachapin/p/practice-nothing-the-most-profound?r=8nzw3&utm_campaign=post-expanded-share&utm_medium=web';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/baidsamyak/p/the-no-hunger-games-how-glp-1-medication' WHERE id = 142 AND url = 'https://open.substack.com/pub/baidsamyak/p/the-no-hunger-games-how-glp-1-medication?r=8nzw3&utm_campaign=post-expanded-share&utm_medium=web';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/nicoles/p/mental-frames-for-the-future' WHERE id = 191 AND url = 'https://open.substack.com/pub/nicoles/p/mental-frames-for-the-future?r=8nzw3&utm_campaign=post-expanded-share&utm_medium=web';
UPDATE public.content_entries SET url = 'https://www.ft.com/content/41d1da8f-e1a8-4953-9d89-a8caa84cd26c' WHERE id = 192 AND url = 'https://www.ft.com/content/41d1da8f-e1a8-4953-9d89-a8caa84cd26c?syn-25a6b1a6=1';
UPDATE public.content_entries SET url = 'https://open.substack.com/pub/benthams/p/the-view-from-beyond-time' WHERE id = 227 AND url = 'https://open.substack.com/pub/benthams/p/the-view-from-beyond-time?r=8nzw3&utm_campaign=post-expanded-share';
UPDATE public.content_entries SET url = 'https://x.com/creatine_cycle/status/2088313169290924308' WHERE id = 236 AND url = 'https://x.com/creatine_cycle/status/2088313169290924308?s=20';
UPDATE public.content_entries SET url = 'https://politicalpolicy.substack.com/p/you-dont-hate-exam-tricks-you-hate' WHERE id = 264 AND url = 'https://politicalpolicy.substack.com/p/you-dont-hate-exam-tricks-you-hate?r=1gn092';
UPDATE public.content_entries SET url = 'https://www.astralcodexten.com/p/why-global-trepanation' WHERE id = 313 AND url = 'https://www.astralcodexten.com/p/why-global-trepanation?hide_intro_popup=true';
-- Projects: one LinkedIn demo link.
UPDATE public.projects SET demo_url = 'https://www.linkedin.com/posts/shraddha-kulkarni-6abb5a188_new-weekend-project-use-ai-to-monitor-illegal-activity-7454533868923023361-2Qt8' WHERE id = 13 AND demo_url = 'https://www.linkedin.com/posts/shraddha-kulkarni-6abb5a188_new-weekend-project-use-ai-to-monitor-illegal-activity-7454533868923023361-2Qt8?utm_source=social_share_send&utm_medium=member_desktop_web&rcm=ACoAACxPIGMBaVcf0x2cAU6p3NLyQvLIdmL7rJg';
COMMIT;
-- Check: expect 0
SELECT count(*) AS tracking_links_left FROM public.content_entries WHERE url ~* '[?&](utm_|si=|fbclid|gclid|twclid|syn-|pp=)';

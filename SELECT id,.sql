SELECT id,
       code,
       title,
       semester,
       clo,
       statement,
       domain,
       taxonomy,
       plo,
       cid
FROM public.clo
LIMIT 1000;
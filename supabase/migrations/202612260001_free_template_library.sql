-- Make every CVForge design available without a payment entitlement.
-- Existing CV content and payment history are preserved.
update public.templates
set tier = 'standard', price_minor = 0, active = true
where id in ('monogram', 'atelier');

insert into public.templates (id, display_name, tier, price_minor, active, config)
values
('essential','Essential','standard',0,true,jsonb_build_object('layout','minimal-single-column','source','cvforge-original')),
('editorial','Editorial','standard',0,true,jsonb_build_object('layout','editorial-classic','source','cvforge-original')),
('monogram','Monogram','standard',0,true,jsonb_build_object('layout','centered-personal','source','cvforge-original')),
('atelier','Atelier','standard',0,true,jsonb_build_object('layout','asymmetric-rail','source','cvforge-original')),
('classic','Classic','standard',0,true,jsonb_build_object('layout','traditional','source','cvforge-original')),
('tech','Tech','standard',0,true,jsonb_build_object('layout','technical-skills','source','cvforge-original')),
('graduate','Graduate','standard',0,true,jsonb_build_object('layout','education-first','source','cvforge-original')),
('modern','Modern','standard',0,true,jsonb_build_object('layout','split-header','source','cvforge-original')),
('executive','Executive','standard',0,true,jsonb_build_object('layout','leadership-banner','source','cvforge-original')),
('creative','Creative','standard',0,true,jsonb_build_object('layout','expressive-portfolio','source','cvforge-original')),
('timeline','Timeline','standard',0,true,jsonb_build_object('layout','career-timeline','source','cvforge-original')),
('compact','Compact','standard',0,true,jsonb_build_object('layout','dense-single-column','source','cvforge-original')),
('nordic','Nordic','standard',0,true,jsonb_build_object('layout','scandinavian-minimal','source','cvforge-original')),
('cobalt','Cobalt','standard',0,true,jsonb_build_object('layout','banner-header','source','cvforge-original')),
('orbit','Orbit','standard',0,true,jsonb_build_object('layout','framed-executive','source','cvforge-original')),
('quantum','Quantum','standard',0,true,jsonb_build_object('layout','technical-left-rail','source','cvforge-original')),
('aurora','Aurora','standard',0,true,jsonb_build_object('layout','creative-left-rail','source','cvforge-original')),
('onyx','Onyx','standard',0,true,jsonb_build_object('layout','dark-left-rail','source','cvforge-original')),
('meridian','Meridian','standard',0,true,jsonb_build_object('layout','balanced-left-rail','source','cvforge-original')),
('vanguard','Vanguard','standard',0,true,jsonb_build_object('layout','leadership-banner','source','cvforge-original')),
('summit','Summit','standard',0,true,jsonb_build_object('layout','right-rail','source','cvforge-original')),
('stack','Stack','standard',0,true,jsonb_build_object('layout','developer-left-rail','source','cvforge-original')),
('dev-terminal','Dev Terminal','standard',0,true,jsonb_build_object('layout','monospace-developer','source','cvforge-original')),
('oxford','Oxford','standard',0,true,jsonb_build_object('layout','serif-academic','source','cvforge-original')),
('heritage','Heritage','standard',0,true,jsonb_build_object('layout','warm-classic','source','cvforge-original')),
('europa','Europa','standard',0,true,jsonb_build_object('layout','international-structured','source','cvforge-original')),
('london','London','standard',0,true,jsonb_build_object('layout','british-chronological','source','cvforge-original')),
('clinical','Clinical','standard',0,true,jsonb_build_object('layout','healthcare-left-rail','source','cvforge-original')),
('ledger','Ledger','standard',0,true,jsonb_build_object('layout','accounting-left-rail','source','cvforge-original')),
('strategy','Strategy','standard',0,true,jsonb_build_object('layout','consulting-results','source','cvforge-original')),
('product','Product','standard',0,true,jsonb_build_object('layout','product-right-rail','source','cvforge-original')),
('career-change','Career Change','standard',0,true,jsonb_build_object('layout','transferable-skills-first','source','cvforge-original')),
('academic','Academic','standard',0,true,jsonb_build_object('layout','research-academic','source','cvforge-original')),
('portfolio','Portfolio','standard',0,true,jsonb_build_object('layout','creative-showcase','source','cvforge-original')),
('photo-profile','Photo Profile','standard',0,true,jsonb_build_object('layout','photo-friendly-header','source','cvforge-original')),
('split-rail','Split Rail','standard',0,true,jsonb_build_object('layout','strong-left-rail','source','cvforge-original'))
on conflict (id) do update set
  display_name = excluded.display_name,
  tier = 'standard',
  price_minor = 0,
  active = true,
  config = excluded.config;

/* Croissant-Rouge Zarzis — data layer (demo mode).
   Everything is kept in this browser (localStorage). Later this file is the only
   one to swap for a real database: every page goes through CRZ.* functions. */
(function () {
  'use strict';
  var KEY = 'crz-demo-v1';

  function L(ar, fr) { return { ar: ar, fr: fr == null ? '' : fr }; }
  function opt(list) { return list.map(function (o) { return L(o[0], o[1], o[2]); }); }

  var PROGRAM_OPTS = opt([
    ['الإغاثة', 'Secours', 'Relief'], ['العمل الاجتماعي', 'Action sociale', 'Social action'], ['الصحة', 'Santé', 'Health'],
    ['الإسعافات الأولية', 'Premiers secours', 'First aid'], ['الشباب', 'Jeunesse', 'Youth'], ['نشر المبادئ', 'Diffusion', 'Dissemination']
  ]);
  var DAY_OPTS = opt([
    ['الاثنين', 'Lundi', 'Monday'], ['الثلاثاء', 'Mardi', 'Tuesday'], ['الأربعاء', 'Mercredi', 'Wednesday'], ['الخميس', 'Jeudi', 'Thursday'],
    ['الجمعة', 'Vendredi', 'Friday'], ['السبت', 'Samedi', 'Saturday'], ['الأحد', 'Dimanche', 'Sunday']
  ]);

  function seed() {
    var now = new Date();
    function daysAgo(d, h) { var x = new Date(now.getTime() - d * 864e5); if (h != null) x.setHours(h, 15, 0, 0); return x.toISOString(); }

    var programs = [
      { id: 'relief', n: '01', title: L('الإغاثة', 'Secours', 'Relief'),
        short: L('التدخل عند الكوارث والحوادث، ودعم الخدمات الصحية، وتكوين المتطوعين في إدارة الأزمات', 'Intervention lors des catastrophes et accidents, soutien aux services de santé, formation à la gestion de crise', 'Responding to disasters and accidents, supporting health services, training in crisis management'),
        long: L('التدخل عند الكوارث والحوادث ودعم الخدمات الصحية، وتكوين المتطوعين في الاستعداد للطوارئ وإدارتها', 'Intervenir lors des catastrophes et des accidents, soutenir les services de santé et former les bénévoles à la préparation et à la gestion des urgences.', 'Responding to disasters and accidents, supporting health services and training volunteers in emergency preparedness and management.'),
        bullets: { ar: ['التدخل السريع عند الحوادث والكوارث الطبيعية', 'إيصال المساعدات العاجلة إلى المتضررين', 'تكوين فرق التدخل في إدارة الأزمات'], fr: ['Intervention rapide lors des accidents et catastrophes naturelles', 'Acheminement de l’aide d’urgence aux sinistrés', 'Formation des équipes d’intervention à la gestion de crise'], en: ['Rapid response to accidents and natural disasters', 'Delivering emergency aid to people affected', 'Training response teams in crisis management'] }, image: 'assets/img/photos/field-support.jpg' },
      { id: 'social', n: '02', title: L('العمل الاجتماعي', 'Action sociale', 'Social action'),
        short: L('مرافقة العائلات والأشخاص في وضعية هشاشة داخل مجتمعنا المحلي', 'Accompagnement des familles et des personnes en situation de précarité', 'Supporting families and people in vulnerable situations'),
        long: L('الاستجابة لاحتياجات الأشخاص والعائلات في وضعية هشاشة داخل مجتمعنا المحلي', 'Répondre aux besoins des personnes et des familles en situation de précarité dans notre communauté.', 'Meeting the needs of people and families in vulnerable situations in our community.'),
        bullets: { ar: ['حملات المساعدات الغذائية والعودة المدرسية', 'زيارة كبار السن والأشخاص ذوي الإعاقة', 'توجيه العائلات نحو الخدمات المتاحة'], fr: ['Campagnes d’aide alimentaire et de rentrée scolaire', 'Visites aux personnes âgées et aux personnes handicapées', 'Orientation des familles vers les services disponibles'], en: ['Food aid and back-to-school campaigns', 'Visiting older people and people with disabilities', 'Guiding families to available services'] }, image: 'assets/img/photos/volunteers-group.jpg' },
      { id: 'health', n: '03', title: L('الصحة', 'Santé', 'Health'),
        short: L('حملات تحسيس وتقصّي في إطار الصحة العمومية، ومنها حملات التبرع بالدم', 'Campagnes de sensibilisation et de dépistage, dont les collectes de sang', 'Awareness and screening campaigns, including blood drives'),
        long: L('أنشطة في إطار الصحة العمومية: التحسيس والتقصّي من أجل رفاه الجميع', 'Des actions de santé publique : sensibilisation et dépistage pour le bien-être de tous.', 'Public health activities: awareness and screening for everyone’s wellbeing.'),
        bullets: { ar: ['حملات التبرع بالدم', 'أيام تحسيسية وحملات تقصّي', 'التوعية بالصحة الوقائية'], fr: ['Collectes de sang', 'Journées de sensibilisation et de dépistage', 'Éducation à la santé préventive'], en: ['Blood drives', 'Awareness and screening days', 'Preventive health education'] }, image: 'assets/img/photos/awareness-session.jpg' },
      { id: 'firstaid', n: '04', title: L('الإسعافات الأولية', 'Premiers secours', 'First aid'),
        short: L('تكوين المتطوعين وتأمين التغطية الإسعافية في التظاهرات الرياضية والثقافية', 'Formation des bénévoles et couverture des événements sportifs et culturels', 'Training volunteers and covering sports and cultural events'),
        long: L('تكوين المتطوعين والعموم، وتأمين التغطية الإسعافية خلال الأنشطة الرياضية والثقافية', 'Former les bénévoles et le grand public, et assurer la couverture de secours lors des événements sportifs et culturels.', 'Training volunteers and the public, and providing first-aid cover at sports and cultural events.'),
        bullets: { ar: ['دورات تكوين في الإسعافات الأولية', 'تغطية إسعافية للتظاهرات', 'تمارين محاكاة دورية'], fr: ['Formations aux premiers secours', 'Couverture de secours des événements', 'Exercices de simulation réguliers'], en: ['First-aid training courses', 'First-aid cover for events', 'Regular simulation drills'] }, image: 'assets/img/photos/firstaid-demo.jpg' },
      { id: 'youth', n: '05', title: L('الشباب', 'Jeunesse', 'Youth'),
        short: L('إطار يرافق الشباب ويطوّر كفاءاتهم من خلال العمل التطوعي', 'Un cadre pour accompagner les jeunes et développer leurs compétences par le bénévolat', 'A space for young people to grow their skills through volunteering'),
        long: L('إطار يرافق الشباب ويطوّر كفاءاتهم ويشجّعهم على المبادرة من خلال العمل التطوعي', 'Un cadre qui accompagne les jeunes, développe leurs compétences et encourage leur initiative grâce au bénévolat.', 'A space that supports young people, builds their skills and encourages initiative through volunteering.'),
        bullets: { ar: ['نوادي الشباب في المدارس والمعاهد', 'أنشطة بيئية ومجتمعية', 'تكوين القيادات الشابة'], fr: ['Clubs de jeunes dans les écoles et lycées', 'Actions environnementales et citoyennes', 'Formation de jeunes leaders'], en: ['Youth clubs in schools', 'Environmental and community activities', 'Training young leaders'] }, image: 'assets/img/photos/youth-session.jpg' },
      { id: 'diffusion', n: '06', title: L('نشر المبادئ', 'Diffusion', 'Dissemination'),
        short: L('التعريف بالمبادئ الأساسية للحركة وبالقانون الدولي الإنساني', 'Faire connaître les principes du Mouvement et le droit international humanitaire', 'Promoting the Movement’s principles and international humanitarian law'),
        long: L('التعريف بالمبادئ الأساسية للحركة وبالقانون الدولي الإنساني من أجل تأثير إيجابي في المجتمع', 'Faire connaître les Principes fondamentaux du Mouvement et le droit international humanitaire pour un impact positif dans la société.', 'Promoting the Movement’s Fundamental Principles and international humanitarian law for a positive impact on society.'),
        bullets: { ar: ['ورشات حول المبادئ الأساسية السبعة', 'التعريف بالقانون الدولي الإنساني', 'التوعية بحماية الشارة واحترامها'], fr: ['Ateliers sur les sept Principes fondamentaux', 'Initiation au droit international humanitaire', 'Sensibilisation au respect de l’emblème'], en: ['Workshops on the seven Fundamental Principles', 'Introducing international humanitarian law', 'Raising awareness of respect for the emblem'] }, image: 'assets/img/photos/trainer-whiteboard.jpg' }
    ];

    var news = [
      { id: 'n1', program: 'health', date: '2026-11-28', status: 'published', pinned: true, cover: 'assets/img/photos/awareness-session.jpg', gallery: [],
        title: L('حملة للتبرع بالدم في جرجيس: كل قطرة تنقذ حياة', 'Collecte de sang à Zarzis : chaque goutte sauve une vie', 'Blood drive in Zarzis: every drop saves a life'),
        summary: L('نظّمت الهيئة يوماً مفتوحاً للتبرع بالدم بمقرّها في جرجيس، شارك فيه متطوعون وأهالي من مختلف أحياء المدينة. تولّى فريق الإسعاف استقبال المتبرعين ومرافقتهم طوال اليوم.', 'Le comité a organisé une journée de don de sang dans ses locaux à Zarzis, avec des bénévoles et des habitants de tous les quartiers. L’équipe de secourisme a accueilli et accompagné les donneurs toute la journée.', 'The committee held an open blood donation day at its Zarzis office, joined by volunteers and residents from across the city. The first-aid team welcomed and looked after donors all day.'),
        body: L('نظّمت الهيئة المحلية للهلال الأحمر التونسي بجرجيس يوماً مفتوحاً للتبرع بالدم بمقرّها، بالتعاون مع مركز نقل الدم بالجهة.\n\nشارك في الحملة متطوعون وأهالي من مختلف أحياء المدينة، وتولّى فريق الإسعاف استقبال المتبرعين ومرافقتهم طوال اليوم. نشكر كل من ساهم في إنجاح هذه المبادرة، ونذكّر بأن التبرع بالدم ممكن كل ثلاثة أشهر.', 'Le comité local du Croissant-Rouge Tunisien à Zarzis a organisé une journée de don de sang dans ses locaux, avec le centre régional de transfusion.\n\nDes bénévoles et des habitants de tous les quartiers ont participé. L’équipe de secourisme a accueilli et accompagné les donneurs toute la journée. Merci à toutes celles et ceux qui ont contribué : il est possible de donner son sang tous les trois mois.', 'The Zarzis local committee of the Tunisian Red Crescent held an open blood donation day at its office, together with the regional transfusion centre.\n\nVolunteers and residents from across the city took part, and the first-aid team welcomed and looked after donors all day. Thank you to everyone who helped: you can give blood every three months.') },
      { id: 'n2', program: 'firstaid', date: '2026-11-21', status: 'published', pinned: false, cover: 'assets/img/photos/firstaid-demo.jpg', gallery: [],
        title: L('دورة تكوين في الإسعافات الأولية لفائدة المتطوعين الجدد', 'Formation aux premiers secours pour les nouveaux bénévoles', 'First-aid training for new volunteers'),
        summary: L('تابع عشرون متطوعاً جديداً دورة تطبيقية في الإسعافات الأولية أشرف عليها مكوّنو الهيئة.', 'Vingt nouveaux bénévoles ont suivi une formation pratique aux premiers secours avec les formateurs du comité.', 'Twenty new volunteers completed hands-on first-aid training with the committee’s trainers.'),
        body: L('تابع عشرون متطوعاً جديداً دورة تطبيقية في الإسعافات الأولية أشرف عليها مكوّنو الهيئة.\n\nتناولت الدورة الإنعاش القلبي الرئوي ووضعية الأمان والتعامل مع النزيف والحروق، وختمت بتمرين محاكاة.', 'Vingt nouveaux bénévoles ont suivi une formation pratique aux premiers secours avec les formateurs du comité.\n\nAu programme : réanimation cardio-pulmonaire, position latérale de sécurité, hémorragies et brûlures, puis un exercice de simulation.', 'Twenty new volunteers completed hands-on first-aid training with the committee’s trainers.\n\nThe course covered CPR, the recovery position, bleeding and burns, and ended with a simulation exercise.') },
      { id: 'n3', program: 'youth', date: '2026-11-06', status: 'published', pinned: false, cover: 'assets/img/photos/youth-session.jpg', gallery: [],
        title: L('نادي الشباب: أنشطة توعوية في المدارس حول المبادئ الإنسانية', 'Club jeunesse : des ateliers dans les écoles sur les principes humanitaires', 'Youth club: school activities on humanitarian principles'),
        summary: L('زار متطوعو نادي الشباب عدداً من مدارس جرجيس للتعريف بالمبادئ الإنسانية بطريقة تفاعلية.', 'Les bénévoles du club jeunesse ont visité plusieurs écoles de Zarzis pour présenter les principes humanitaires de façon ludique.', 'Youth club volunteers visited several Zarzis schools to introduce humanitarian principles in an interactive way.'),
        body: L('زار متطوعو نادي الشباب عدداً من مدارس جرجيس للتعريف بالمبادئ الإنسانية بطريقة تفاعلية، عبر ألعاب وتمارين جماعية.', 'Les bénévoles du club jeunesse ont visité plusieurs écoles de Zarzis pour présenter les principes humanitaires à travers des jeux et des exercices en groupe.', 'Youth club volunteers visited several Zarzis schools to introduce humanitarian principles through games and group exercises.') },
      { id: 'n4', program: 'relief', date: '2026-10-15', status: 'published', pinned: false, cover: 'assets/img/photos/trainer-whiteboard.jpg', gallery: [],
        title: L('تمرين محاكاة للتدخل في حالات الطوارئ مع الحماية المدنية', 'Exercice de simulation d’urgence avec la Protection civile', 'Emergency simulation exercise with Civil Protection'),
        summary: L('شارك فريق التدخل في تمرين مشترك مع الحماية المدنية لاختبار سرعة الاستجابة والتنسيق.', 'L’équipe d’intervention a participé à un exercice commun avec la Protection civile pour tester la réactivité et la coordination.', 'The response team took part in a joint exercise with Civil Protection to test response speed and coordination.'),
        body: L('شارك فريق التدخل في تمرين مشترك مع الحماية المدنية لاختبار سرعة الاستجابة والتنسيق بين الفرق.', 'L’équipe d’intervention a participé à un exercice commun avec la Protection civile pour tester la réactivité et la coordination des équipes.', 'The response team took part in a joint exercise with Civil Protection to test response speed and coordination between teams.') },
      { id: 'n5', program: 'diffusion', date: '2026-10-02', status: 'draft', pinned: false, cover: 'assets/img/photos/youth-session.jpg', gallery: [],
        title: L('ورشة حول القانون الدولي الإنساني لفائدة طلبة الجهة', '', ''),
        summary: L('ورشة تعريفية بالقانون الدولي الإنساني لفائدة طلبة الجامعات بالجهة.', '', ''),
        body: L('ورشة تعريفية بالقانون الدولي الإنساني لفائدة طلبة الجامعات بالجهة، بمشاركة مكوّنين من الهلال الأحمر التونسي.', '', '') },
      { id: 'n6', program: 'health', date: '2026-09-18', status: 'published', pinned: false, cover: 'assets/img/photos/training-manikin.jpg', gallery: [],
        title: L('يوم تحسيسي حول الوقاية من الأمراض المزمنة', 'Journée de sensibilisation à la prévention des maladies chroniques', 'Awareness day on preventing chronic diseases'),
        summary: L('قيس ضغط الدم ونسبة السكر لأكثر من مئة مواطن، مع نصائح حول نمط العيش الصحي.', 'Mesure de la tension et de la glycémie pour plus de cent personnes, avec des conseils d’hygiène de vie.', 'Blood pressure and blood sugar checks for over a hundred people, with healthy-living advice.'),
        body: L('قيس متطوعو برنامج الصحة ضغط الدم ونسبة السكر لأكثر من مئة مواطن، وقدّموا نصائح حول التغذية والنشاط البدني.', 'Les bénévoles du programme santé ont mesuré la tension et la glycémie de plus de cent personnes et donné des conseils sur l’alimentation et l’activité physique.', 'Health programme volunteers checked blood pressure and blood sugar for over a hundred people and shared advice on diet and physical activity.') },
      { id: 'n7', program: 'social', date: '2026-03-10', status: 'published', pinned: false, cover: 'assets/img/photos/field-support.jpg', gallery: [],
        title: L('توزيع مساعدات على العائلات المعوزة بمناسبة شهر رمضان', 'Distribution d’aide aux familles démunies pendant le Ramadan', 'Ramadan aid for families in need'),
        summary: L('وزّع المتطوعون قفافاً غذائية على العائلات المعوزة في مختلف أحياء جرجيس.', 'Les bénévoles ont distribué des colis alimentaires aux familles démunies dans les quartiers de Zarzis.', 'Volunteers delivered food parcels to families in need across Zarzis.'),
        body: L('وزّع المتطوعون قفافاً غذائية على العائلات المعوزة في مختلف أحياء جرجيس، بفضل تبرعات المحسنين.', 'Grâce aux dons, les bénévoles ont distribué des colis alimentaires aux familles démunies dans les quartiers de Zarzis.', 'Thanks to donations, volunteers delivered food parcels to families in need across Zarzis.') }
    ];

    var volunteerSections = [
      { id: 's1', title: L('المعلومات الشخصية', 'Informations personnelles', 'Personal information') },
      { id: 's2', title: L('معلومات الاتصال', 'Coordonnées', 'Contact details') },
      { id: 's3', title: L('البرنامج المفضّل والتوفّر', 'Programme et disponibilités', 'Program and availability') },
      { id: 's4', title: L('الخبرة والدافع', 'Expérience et motivation', 'Experience and motivation') }
    ];
    function F(id, sec, type, ar, fr, en, req, width, extra) {
      var f = { id: id, sec: sec, type: type, label: L(ar, fr, en), req: !!req, width: width, pdf: true, options: [] };
      for (var k in extra || {}) f[k] = extra[k];
      return f;
    }
    var volunteerFields = [
      F('f1', 's1', 'text', 'الاسم', 'Prénom', 'First name', 1, 'half', { role: 'firstName' }),
      F('f2', 's1', 'text', 'اللقب', 'Nom', 'Last name', 1, 'half', { role: 'lastName' }),
      F('f3', 's1', 'text', 'الاسم واللقب بالفرنسية', 'Nom et prénom en français', 'Name in French', 0, 'half', { ltr: true }),
      F('f4', 's1', 'date', 'تاريخ الولادة', 'Date de naissance', 'Date of birth', 1, 'half'),
      F('f5', 's1', 'number', 'رقم بطاقة التعريف الوطنية', 'N° de CIN', 'National ID number', 1, 'half', { ltr: true }),
      F('f7', 's1', 'text', 'المهنة أو المستوى الدراسي', 'Profession ou niveau d’études', 'Occupation or education', 0, 'half'),
      F('f6', 's1', 'radio', 'الجنس', 'Sexe', 'Gender', 1, 'full', { options: opt([['ذكر', 'Homme', 'Male'], ['أنثى', 'Femme', 'Female']]) }),
      F('f8', 's2', 'tel', 'الهاتف', 'Téléphone', 'Phone', 1, 'half', { role: 'phone' }),
      F('f9', 's2', 'email', 'البريد الإلكتروني', 'E-mail', 'Email', 1, 'half', { role: 'email', locked: true, hint: L('نرسل إليه رسالة تأكيد الطلب', 'Nous y envoyons la confirmation de votre demande', 'We send your confirmation here') }),
      F('f10', 's2', 'text', 'العنوان', 'Adresse', 'Address', 1, 'full', { placeholder: L('الحي، المنطقة — جرجيس', 'Quartier, zone — Zarzis', 'Neighbourhood, area — Zarzis') }),
      F('f11', 's3', 'multi', 'البرامج التي تهمّك', 'Programmes souhaités', 'Preferred programs', 1, 'full', { options: PROGRAM_OPTS, numbered: true, role: 'program', hint: L('يمكن اختيار أكثر من برنامج', 'Plusieurs choix possibles', 'You can pick more than one') }),
      F('f12', 's3', 'multi', 'الأيام المتاحة', 'Jours disponibles', 'Available days', 1, 'full', { options: DAY_OPTS }),
      F('f13', 's3', 'multi', 'الفترة', 'Créneau', 'Time of day', 0, 'full', { options: opt([['صباحاً', 'Matin', 'Morning'], ['بعد الظهر', 'Après-midi', 'Afternoon'], ['مساءً', 'Soir', 'Evening']]) }),
      F('f14', 's4', 'radio', 'هل تلقيت تكويناً في الإسعافات الأولية؟', 'Avez-vous suivi une formation aux premiers secours ?', 'Have you had first-aid training?', 0, 'full', { options: opt([['نعم', 'Oui', 'Yes'], ['لا', 'Non', 'No']]), pdfLabel: L('تكوين في الإسعافات الأولية', 'Formation secourisme', 'First-aid training') }),
      F('f15', 's4', 'long', 'لماذا تريد التطوع معنا؟', 'Pourquoi souhaitez-vous nous rejoindre ?', 'Why do you want to volunteer with us?', 0, 'full', { pdfLabel: L('الدافع', 'Motivation', 'Motivation') }),
      F('f16', 's4', 'consent', 'أصرّح بصحة المعلومات المقدّمة، وأوافق على المبادئ الأساسية للحركة وعلى استعمال معطياتي لغرض التطوع فقط', 'Je certifie l’exactitude de ces informations et j’adhère aux Principes fondamentaux du Mouvement ; mes données servent uniquement au bénévolat.', 'I confirm this information is correct, I accept the Movement’s Fundamental Principles and agree my data is used for volunteering only.', 1, 'full', { pdf: false })
    ];

    function mailL(subjectAr, subjectFr, subjectEn, bodyAr, bodyFr, bodyEn) { return { on: true, subject: L(subjectAr, subjectFr, subjectEn), body: L(bodyAr, bodyFr, bodyEn) }; }

    var eventFields = function (prefixId) {
      return [
        F(prefixId + 'a', 's1', 'text', 'الاسم واللقب', 'Nom et prénom', 'Full name', 1, 'half', { role: 'name' }),
        F(prefixId + 'b', 's1', 'tel', 'الهاتف', 'Téléphone', 'Phone', 0, 'half', { role: 'phone' }),
        F(prefixId + 'c', 's1', 'email', 'البريد الإلكتروني', 'E-mail', 'Email', 1, 'full', { role: 'email', locked: true, hint: L('نرسل إليه رسالة تأكيد التسجيل', 'Nous y envoyons la confirmation', 'We send your confirmation here') }),
        F(prefixId + 'd', 's1', 'radio', 'التسجيل', 'Inscription', 'Registering', 0, 'full', { options: opt([['بصفة فردية', 'À titre individuel', 'As an individual'], ['عن مؤسسة', 'Pour un organisme', 'For an organisation']]) }),
        F(prefixId + 'e', 's1', 'text', 'اسم المؤسسة (اختياري)', 'Nom de l’organisme (facultatif)', 'Organisation name (optional)', 0, 'full'),
        F(prefixId + 'f', 's1', 'long', 'ملاحظات (اختياري)', 'Remarques (facultatif)', 'Notes (optional)', 0, 'full'),
        F(prefixId + 'g', 's1', 'consent', 'أوافق على استعمال معطياتي لتنظيم هذا النشاط فقط', 'J’accepte que mes données servent uniquement à organiser cette activité', 'I agree my data is used only to organise this activity', 1, 'full', { pdf: false })
      ];
    };
    var formSection = [{ id: 's1', title: L('استمارة التسجيل', 'Formulaire d’inscription', 'Registration form') }];

    var forms = [
      { id: 'volunteer', kind: 'volunteer', type: 'volunteer', prefix: 'CRTZ', title: L('استمارة انخراط متطوّع', 'Fiche d’adhésion — Bénévole', 'Volunteer membership form'),
        sections: volunteerSections, fields: volunteerFields, status: 'open', showHome: false,
        mail: mailL('تم استلام طلب التطوع', 'Votre demande de bénévolat est bien reçue', 'We received your volunteer application',
          'مرحباً {الاسم}،\nشكراً لرغبتك في التطوع مع الهلال الأحمر التونسي بجرجيس.\nرقم طلبك: {رقم_الطلب}\nسيراجع مسؤول المتطوعين طلبك ويتصل بك خلال الأيام القادمة.',
          'Bonjour {nom},\nMerci de vouloir rejoindre le Croissant-Rouge Tunisien à Zarzis.\nNuméro de demande : {numero}\nLe responsable des bénévoles étudiera votre demande et vous contactera dans les prochains jours.',
          'Hello {name},\nThank you for wanting to volunteer with the Tunisian Red Crescent in Zarzis.\nApplication number: {ref}\nOur volunteer manager will review your application and contact you in the coming days.'),
        updatedAt: daysAgo(3, 11), updatedBy: 'u3' },
      { id: 'firstaid-course', kind: 'event', type: 'training', prefix: 'APS', program: 'firstaid', cover: 'assets/img/photos/training-manikin.jpg',
        title: L('دورة الإسعافات الأولية الأساسية', 'Formation de base aux premiers secours', 'Basic first-aid course'),
        desc: L('دورة تطبيقية ليوم واحد يقدّمها مكوّنو الهيئة: الإنعاش القلبي الرئوي، ووضعية الأمان، والتعامل مع النزيف والحروق. الدورة مفتوحة للعموم ولأعوان المؤسسات.', 'Une formation pratique d’une journée par les formateurs du comité : réanimation cardio-pulmonaire, position latérale de sécurité, hémorragies et brûlures. Ouverte au public et aux agents d’entreprises.', 'A one-day hands-on course by the committee’s trainers: CPR, the recovery position, bleeding and burns. Open to the public and to company staff.'),
        when: L('السبت 10 جانفي 2027، 9:00 – 16:00', 'Samedi 10 janvier 2027, 9h00 – 16h00', 'Saturday 10 January 2027, 9:00 – 16:00'),
        place: L('مقر الهيئة، جرجيس', 'Locaux du comité, Zarzis', 'Committee office, Zarzis'),
        status: 'open', showHome: true, deadline: '2027-01-05', capacity: 20, autoDeadline: true, autoFull: true,
        closedText: L('اكتمل عدد المشاركين في هذه الدورة. تابع صفحتنا لمعرفة مواعيد الدورات القادمة.', 'Cette formation est complète. Suivez-nous pour connaître les prochaines dates.', 'This course is full. Follow us to hear about the next dates.'),
        sections: formSection, fields: eventFields('e1'),
        mail: mailL('تم استلام تسجيلك في «{اسم_النموذج}»', 'Votre inscription à « {formulaire} » est bien reçue', 'Your registration for “{form}” is confirmed',
          'مرحباً {الاسم}،\nشكراً لتسجيلك في «{اسم_النموذج}». هذه تفاصيل تسجيلك:\nرقم التسجيل: {رقم_الطلب}\nالموعد: {الموعد}\nالمكان: {المكان}\nسيتصل بك فريقنا قبل موعد الدورة لتأكيد حضورك. إذا لم تعد قادراً على الحضور، ردّ على هذه الرسالة حتى نمنح مكانك لشخص آخر.',
          'Bonjour {nom},\nMerci pour votre inscription à « {formulaire} ». Voici le détail :\nNuméro d’inscription : {numero}\nDate : {date}\nLieu : {lieu}\nNotre équipe vous contactera avant la formation pour confirmer votre présence. Si vous ne pouvez plus venir, répondez à ce message pour libérer votre place.',
          'Hello {name},\nThank you for registering for “{form}”. Here are your details:\nRegistration number: {ref}\nDate: {date}\nPlace: {place}\nOur team will contact you before the course to confirm. If you can no longer come, reply to this email so we can give your place to someone else.'),
        createdAt: daysAgo(20) },
      { id: 'research-request', kind: 'event', type: 'request', prefix: 'REQ', program: '', cover: null,
        title: L('طلب بحث', 'Demande de recherche', 'Research request'),
        desc: L('[لمن هذا الطلب وكيف تتابعه الهيئة، بانتظار تأكيد المضمون]', '[À qui s’adresse cette demande et comment le comité la suit — contenu à confirmer]', '[Who this request is for and how the committee follows it up — to be confirmed]'),
        when: L('مفتوح طوال السنة', 'Ouvert toute l’année', 'Open all year'), place: L('', '', ''),
        status: 'open', showHome: true, deadline: '', capacity: 0, autoDeadline: false, autoFull: false,
        closedText: L('هذا الطلب غير متاح حالياً.', 'Cette demande n’est pas disponible pour le moment.', 'This request is not available at the moment.'),
        sections: [{ id: 's1', title: L('معطيات الطلب', 'Votre demande', 'Your request') }],
        fields: [
          F('r1', 's1', 'text', 'الاسم واللقب', 'Nom et prénom', 'Full name', 1, 'half', { role: 'name' }),
          F('r2', 's1', 'tel', 'الهاتف', 'Téléphone', 'Phone', 1, 'half', { role: 'phone' }),
          F('r3', 's1', 'email', 'البريد الإلكتروني', 'E-mail', 'Email', 1, 'full', { role: 'email', locked: true, hint: L('نرسل إليه رسالة تأكيد الطلب', 'Nous y envoyons la confirmation', 'We send your confirmation here') }),
          F('r4', 's1', 'long', 'موضوع الطلب', 'Objet de la demande', 'What is your request about?', 1, 'full'),
          F('r5', 's1', 'consent', 'أوافق على استعمال معطياتي لمتابعة هذا الطلب فقط', 'J’accepte que mes données servent uniquement au suivi de cette demande', 'I agree my data is used only to follow up this request', 1, 'full', { pdf: false })
        ],
        mail: mailL('تم استلام طلبك', 'Votre demande est bien reçue', 'We received your request',
          'مرحباً {الاسم}،\nتم استلام «{اسم_النموذج}» برقم {رقم_الطلب}.\nسيتصل بك فريقنا في أقرب الآجال.',
          'Bonjour {nom},\nNous avons bien reçu votre « {formulaire} » (n° {numero}).\nNotre équipe vous contactera rapidement.',
          'Hello {name},\nWe received your “{form}” (no. {ref}).\nOur team will contact you soon.'),
        createdAt: daysAgo(40) },
      { id: 'blood-day', kind: 'event', type: 'event', prefix: 'EVT', program: 'health', cover: 'assets/img/photos/awareness-session.jpg',
        title: L('يوم مفتوح للتبرع بالدم', 'Journée portes ouvertes de don de sang', 'Open blood donation day'),
        desc: L('يوم مفتوح للتبرع بالدم بالتعاون مع مركز نقل الدم بالجهة. يرجى التسجيل مسبقاً لتنظيم المواعيد.', 'Journée de don de sang avec le centre régional de transfusion. Merci de vous inscrire pour organiser les passages.', 'A blood donation day with the regional transfusion centre. Please register so we can plan time slots.'),
        when: L('24 ديسمبر 2026، 9:00 – 17:00', '24 décembre 2026, 9h00 – 17h00', '24 December 2026, 9:00 – 17:00'),
        place: L('مقر الهيئة، جرجيس', 'Locaux du comité, Zarzis', 'Committee office, Zarzis'),
        status: 'closed', showHome: true, deadline: '2026-12-22', capacity: 40, autoDeadline: true, autoFull: true,
        closedText: L('اكتمل العدد. شكراً لكل المتبرعين، وتابعونا لمعرفة الحملة القادمة.', 'C’est complet. Merci à tous les donneurs : suivez-nous pour la prochaine collecte.', 'It’s full. Thank you to all donors — follow us for the next drive.'),
        sections: formSection, fields: eventFields('e2'),
        mail: mailL('تم تسجيلك في «{اسم_النموذج}»', 'Inscription confirmée : « {formulaire} »', 'Registration confirmed: “{form}”',
          'مرحباً {الاسم}،\nتم تسجيلك في «{اسم_النموذج}» برقم {رقم_الطلب}.\nالموعد: {الموعد} — المكان: {المكان}',
          'Bonjour {nom},\nVotre inscription à « {formulaire} » est confirmée (n° {numero}).\nDate : {date} — Lieu : {lieu}',
          'Hello {name},\nYou are registered for “{form}” (no. {ref}).\nDate: {date} — Place: {place}'),
        createdAt: daysAgo(30) },
      { id: 'ihl-workshop', kind: 'event', type: 'event', prefix: 'EVT', program: 'diffusion', cover: 'assets/img/photos/trainer-whiteboard.jpg',
        title: L('ورشة القانون الدولي الإنساني', 'Atelier de droit international humanitaire', 'International humanitarian law workshop'),
        desc: L('ورشة تعريفية بالقانون الدولي الإنساني لفائدة الطلبة.', '', ''), when: L('[التاريخ]', '', ''), place: L('مقر الهيئة، جرجيس', '', ''),
        status: 'hidden', showHome: false, deadline: '', capacity: 30, autoDeadline: false, autoFull: true,
        closedText: L('التسجيل مغلق.', 'Inscriptions closes.', 'Registration is closed.'),
        sections: formSection, fields: eventFields('e3'),
        mail: mailL('تم تسجيلك في «{اسم_النموذج}»', '', '', 'مرحباً {الاسم}،\nتم تسجيلك في «{اسم_النموذج}» برقم {رقم_الطلب}.', '', ''),
        createdAt: daysAgo(5) }
    ];

    var firstNames = ['مريم', 'أمين', 'سارة', 'يوسف', 'إيناس', 'محمد', 'رحمة', 'أيوب', 'هالة', 'وليد', 'نور', 'سليم', 'آمنة', 'كريم', 'ياسمين', 'حمزة', 'خولة', 'بلال', 'درصاف', 'أنس'];
    var lastNames = ['بن صالح', 'الطرابلسي', 'الحامدي', 'بن عمر', 'القاسمي', 'الشابي', 'بن يوسف', 'المرزوقي', 'العياري', 'بن حسين'];
    var frNames = ['Mariem', 'Amine', 'Sarra', 'Youssef', 'Ines', 'Mohamed', 'Rahma', 'Ayoub', 'Hela', 'Walid', 'Nour', 'Slim', 'Amna', 'Karim', 'Yasmine', 'Hamza', 'Khaoula', 'Bilel', 'Dorsaf', 'Anas'];
    var frLast = ['Ben Salah', 'Trabelsi', 'Hamdi', 'Ben Amor', 'Gasmi', 'Chebbi', 'Ben Youssef', 'Marzouki', 'Ayari', 'Ben Hassine'];
    var hoods = ['حي النور', 'حمادي الشط', 'السويحل', 'حسي الجربي', 'الزاوية', 'وسط المدينة', 'سوق الأحد'];
    var jobs = ['طالبة طب', 'أستاذ', 'طالب', 'ممرضة', 'تقني', 'موظف', 'تلميذة باكالوريا', 'مهندس'];
    function email(i) { return (frNames[i % 20] + '.' + frLast[i % 10].split(' ').pop()).toLowerCase() + '@example.com'; }
    function phone(i) { return '+216 2' + (i % 10) + ' ' + String(100 + i * 37).slice(-3) + ' ' + String(200 + i * 53).slice(-3); }

    var responses = [];
    var vStatus = ['refused', 'accepted', 'accepted', 'review', 'review', 'new', 'new', 'new'];
    var vProg = [[4], [3, 0], [0], [1], [5], [2], [4, 1], [3, 0]];
    for (var i = 0; i < 8; i++) {
      var g = i % 2 === 0 ? 1 : 0;
      responses.push({ id: 'v' + (5 + i), formId: 'volunteer', ref: 'CRTZ-' + String(5 + i).padStart(4, '0'), createdAt: daysAgo(16 - i * 2, 10), status: vStatus[i], note: i === 3 ? 'اتصلت بها، موعد جلسة تعريفية يوم السبت' : '', lang: 'ar', mailId: 'seed',
        data: { f1: firstNames[i * 2 + g], f2: lastNames[i], f3: frNames[i * 2 + g] + ' ' + frLast[i], f4: (1990 + i) + '-0' + (1 + i % 9) + '-1' + i, f5: String(10000000 + i * 1234567).slice(0, 8), f6: g === 0 ? 1 : 0, f7: jobs[i], f8: phone(i), f9: email(i * 2 + g), f10: hoods[i % 7] + '، جرجيس', f11: vProg[i], f12: i % 2 ? [5, 6] : [2, 5, 6], f13: [0], f14: i % 3 === 0 ? 0 : 1, f15: 'أرغب في المساهمة في خدمة أهالي جرجيس وتعلّم الإسعافات الأولية.', f16: true } });
    }
    for (i = 0; i < 8; i++) {
      responses.push({ id: 't' + i, formId: 'firstaid-course', ref: 'APS-' + String(35 + i).padStart(4, '0'), createdAt: daysAgo(12 - i, 9 + i % 6), status: 'new', note: '', lang: 'ar', mailId: 'seed',
        data: { e1a: firstNames[(i + 5) % 20] + ' ' + lastNames[(i + 3) % 10], e1b: phone(i + 20), e1c: email(i + 5), e1d: i === 2 ? 1 : 0, e1e: i === 2 ? 'شركة [الاسم]' : '', e1f: '', e1g: true } });
    }
    for (i = 0; i < 3; i++) {
      responses.push({ id: 'r' + i, formId: 'research-request', ref: 'REQ-' + String(1 + i).padStart(4, '0'), createdAt: daysAgo(25 - i * 6, 14), status: 'new', note: '', lang: 'ar', mailId: 'seed',
        data: { r1: firstNames[(i + 11) % 20] + ' ' + lastNames[(i + 6) % 10], r2: phone(i + 40), r3: email(i + 11), r4: '[نص الطلب كما كتبه صاحبه]', r5: true } });
    }
    for (i = 0; i < 40; i++) {
      responses.push({ id: 'b' + i, formId: 'blood-day', ref: 'EVT-' + String(1 + i).padStart(4, '0'), createdAt: daysAgo(14 - Math.floor(i / 5), 8 + i % 10), status: 'new', note: '', lang: 'ar', mailId: 'seed',
        data: { e2a: firstNames[i % 20] + ' ' + lastNames[(i * 3) % 10], e2b: phone(i + 60), e2c: email(i), e2d: 0, e2e: '', e2f: '', e2g: true } });
    }

    var messages = [
      { id: 'm1', name: 'سليم الحامدي', contact: '+216 22 345 678', subject: 'استفسار عن التطوع في فريق الإسعاف', body: 'السلام عليكم، أرغب في الانضمام إلى فريق الإسعافات الأولية وأريد معرفة الشروط والوثائق المطلوبة. شكراً.', createdAt: daysAgo(0, 10), status: 'new', read: false, archived: false, forward: '', note: '' },
      { id: 'm2', name: 'هالة بن عمر', contact: 'hela.benamor@example.com', subject: 'طلب مساعدة لعائلة في حي السويحل', body: 'أكتب إليكم بخصوص عائلة تحتاج إلى مساعدة عاجلة بعد فقدان معيلها. يمكنني تزويدكم بالتفاصيل عبر الهاتف.', createdAt: daysAgo(1, 16), status: 'new', read: false, archived: false, forward: '', note: '' },
      { id: 'm3', name: 'جمعية [الاسم]', contact: '+216 75 000 111', subject: 'اقتراح شراكة مع جمعية محلية', body: 'نحن جمعية محلية ونرغب في تنظيم نشاط مشترك معكم خلال العطلة المدرسية.', createdAt: daysAgo(1, 9), status: 'new', read: false, archived: false, forward: '', note: '' },
      { id: 'm4', name: 'كريم الشابي', contact: 'karim.chebbi@example.com', subject: 'دورة إسعافات أولية للعموم', body: 'هل تنظمون دورات تكوين في الإسعافات الأولية لفائدة موظفي شركة؟ نحن حوالي 15 شخصاً.', createdAt: daysAgo(6, 11), status: 'doing', read: true, archived: false, forward: 'u3', note: 'أرسلت له رابط دورة جانفي' },
      { id: 'm5', name: 'آمنة القاسمي', contact: '+216 98 765 432', subject: 'شكر وتقدير', body: 'شكراً لفريقكم على التدخل السريع خلال التظاهرة الرياضية يوم الأحد.', createdAt: daysAgo(9, 18), status: 'done', read: true, archived: false, forward: '', note: '' }
    ];

    var users = [
      { id: 'u1', name: 'أنيس المشرف', email: 'admin@example.com', role: 'super', active: true, lastLogin: daysAgo(0, 9) },
      { id: 'u2', name: 'حنان المحررة', email: 'news@example.com', role: 'editor', active: true, lastLogin: daysAgo(1, 15) },
      { id: 'u3', name: 'طارق المسؤول', email: 'volunteers@example.com', role: 'manager', active: true, lastLogin: daysAgo(3, 12) },
      { id: 'u4', name: 'حسام', email: 'old.editor@example.com', role: 'editor', active: false, lastLogin: daysAgo(80, 10) }
    ];

    var activity = [
      { id: 'a1', at: daysAgo(0, 8), user: 'u2', text: L('نشر خبراً جديداً', 'a publié une actualité', 'published a news item') },
      { id: 'a2', at: daysAgo(1, 14), user: 'u3', text: L('قبل الطلب CRTZ-0007 وصدّره PDF', 'a accepté la demande CRTZ-0007 et l’a exportée en PDF', 'accepted application CRTZ-0007 and exported it') },
      { id: 'a3', at: daysAgo(3, 11), user: 'u3', text: L('أضاف حقلاً إلى استمارة التطوع', 'a ajouté un champ au formulaire bénévole', 'added a field to the volunteer form') },
      { id: 'a4', at: daysAgo(7, 10), user: 'u1', text: L('حدّث شرائح الواجهة الرئيسية', 'a mis à jour les diapositives de l’accueil', 'updated the home page slides') }
    ];

    var settings = {
      contact: { address: L('[عنوان المقر]، جرجيس', '[Adresse du local], Zarzis', '[Office address], Zarzis'), phone: '[+216 00 000 000]', email: 'contact@croissantrougezarzis.org',
        hours: L('[أيام وساعات الاستقبال]', '[Jours et horaires d’accueil]', '[Opening days and hours]'), facebook: 'https://facebook.com', instagram: 'https://instagram.com', maps: '' },
      slides: [
        { id: 'sl1', type: 'message', on: true, image: 'assets/img/photos/field-support.jpg',
          title: L('إلى جانب أهالي جرجيس، في كل الظروف', 'Aux côtés des habitants de Zarzis, en toutes circonstances', 'Beside the people of Zarzis, whatever happens'),
          text: L('الهيئة المحلية للهلال الأحمر التونسي بجرجيس جمعية إنسانية تطوعية. نقدّم الإسعاف والإغاثة والدعم الاجتماعي والصحي، وننشر المبادئ الإنسانية في جهتنا.', 'Le comité local du Croissant-Rouge Tunisien à Zarzis est une association humanitaire de bénévoles. Nous apportons secours, aide sociale et soutien sanitaire, et diffusons les principes humanitaires dans notre région.', 'The Zarzis local committee of the Tunisian Red Crescent is a volunteer humanitarian association. We provide first aid, relief, social and health support, and promote humanitarian principles in our region.'),
          btn1: L('انضم متطوعاً', 'Devenir bénévole', 'Become a volunteer'), link1: 'volunteer.html',
          btn2: L('تعرّف علينا', 'Qui sommes-nous', 'About us'), link2: 'about.html' },
        { id: 'sl2', type: 'activity', on: true, form: 'firstaid-course', image: null, title: L('', '', ''), text: L('', '', ''), btn1: L('', '', '') },
        { id: 'sl3', type: 'message', on: true, image: 'assets/img/photos/volunteers-group.jpg',
          title: L('ستة برامج، وفريق واحد في خدمة جرجيس', 'Six programmes, une seule équipe au service de Zarzis', 'Six programs, one team serving Zarzis'),
          text: L('من الإغاثة والصحة إلى الشباب ونشر المبادئ الإنسانية: اكتشف برامجنا واختر المجال الذي تريد أن تساهم فيه.', 'Secours, santé, jeunesse, diffusion des principes humanitaires : découvrez nos programmes et choisissez où vous engager.', 'From relief and health to youth work and humanitarian principles: explore our programs and choose where to help.'),
          btn1: L('اكتشف برامجنا', 'Découvrir nos programmes', 'Explore our programs'), link1: 'programs.html', btn2: L('انضم متطوعاً', 'Devenir bénévole', 'Become a volunteer'), link2: 'volunteer.html' }
      ],
      slideSeconds: 7,
      cta: { title: L('كن جزءاً من فريق المتطوعين', 'Rejoignez l’équipe des bénévoles', 'Join our volunteer team'),
        text: L('املأ الاستمارة في دقائق، وسيتواصل معك فريقنا لتحديد البرنامج الذي يناسبك', 'Remplissez le formulaire en quelques minutes : notre équipe vous contactera pour choisir le programme qui vous convient.', 'Fill in the form in a few minutes and our team will contact you to find the right program for you.'),
        btn: L('املأ استمارة التطوع', 'Remplir le formulaire', 'Fill in the form') },
      sections: [{ key: 'hero', on: true }, { key: 'events', on: true }, { key: 'news', on: true }, { key: 'programs', on: true }, { key: 'principles', on: true }, { key: 'cta', on: true }, { key: 'contact', on: true }],
      newsCount: 4,
      about: {
        intro: L('الهيئة المحلية بجرجيس فرع من فروع الهلال الأحمر التونسي. يعمل متطوعونا كل يوم لتخفيف المعاناة وحماية الكرامة الإنسانية، دون أي تمييز.', 'Le comité local de Zarzis est une branche du Croissant-Rouge Tunisien. Chaque jour, nos bénévoles agissent pour soulager les souffrances et protéger la dignité humaine, sans aucune discrimination.', 'The Zarzis local committee is a branch of the Tunisian Red Crescent. Every day our volunteers work to ease suffering and protect human dignity, without discrimination.'),
        image: 'assets/img/photos/volunteers-group.jpg',
        timeline: [
          { year: L('1957', '1957', '1957'), text: L('الاعتراف بالهلال الأحمر التونسي جمعيةً ذات مصلحة عمومية بمقتضى أمر 6 ماي 1957', 'Reconnaissance du Croissant-Rouge Tunisien comme association d’utilité publique (décret du 6 mai 1957)', 'The Tunisian Red Crescent is recognised as a public-interest association (decree of 6 May 1957)') },
          { year: L('[سنة]', '[Année]', '[Year]'), text: L('تأسيس الهيئة المحلية بجرجيس. [سطر عن ظروف التأسيس]', 'Création du comité local de Zarzis. [Une ligne sur sa création]', 'The Zarzis local committee is founded. [One line on how it started]') },
          { year: L('[سنة]', '[Année]', '[Year]'), text: L('[محطة بارزة: تدخل كبير، شراكة، افتتاح مقر…]', '[Un moment marquant : grande intervention, partenariat, nouveau local…]', '[A milestone: major response, partnership, new office…]') },
          { year: L('اليوم', 'Aujourd’hui', 'Today'), text: L('120 متطوعاً وستة برامج نشيطة في خدمة أهالي جرجيس', '120 bénévoles et six programmes actifs au service des habitants de Zarzis', '120 volunteers and six active programs serving the people of Zarzis') }
        ],
        team: [
          { name: L('[الاسم واللقب]', '[Nom Prénom]', '[Full name]'), role: L('رئيس الهيئة', 'Président', 'President'), photo: null },
          { name: L('[الاسم واللقب]', '[Nom Prénom]', '[Full name]'), role: L('نائب الرئيس', 'Vice-président', 'Vice-president'), photo: null },
          { name: L('[الاسم واللقب]', '[Nom Prénom]', '[Full name]'), role: L('الكاتب العام', 'Secrétaire général', 'Secretary general'), photo: null },
          { name: L('[الاسم واللقب]', '[Nom Prénom]', '[Full name]'), role: L('أمين المال', 'Trésorier', 'Treasurer'), photo: null },
          { name: L('[الاسم واللقب]', '[Nom Prénom]', '[Full name]'), role: L('مسؤول المتطوعين', 'Responsable des bénévoles', 'Volunteer manager'), photo: null },
          { name: L('[الاسم واللقب]', '[Nom Prénom]', '[Full name]'), role: L('مسؤول الشباب', 'Responsable jeunesse', 'Youth officer'), photo: null }
        ]
      },
      volunteerPage: {
        steps: [L('املأ الاستمارة وأرسلها', 'Remplissez et envoyez le formulaire', 'Fill in and send the form'), L('يراجع مسؤول المتطوعين طلبك ويتصل بك', 'Le responsable des bénévoles étudie votre demande et vous contacte', 'Our volunteer manager reviews your application and calls you'), L('تحضر جلسة تعريفية بالمقر', 'Vous assistez à une séance d’accueil au local', 'You attend a welcome session at the office')],
        privacy: L('معطياتك الشخصية تُستعمل فقط لمتابعة طلب التطوع، ولا يطّلع عليها إلا المسؤولون المخوّلون', 'Vos données personnelles servent uniquement au suivi de votre demande et ne sont consultées que par les responsables habilités.', 'Your personal data is used only to follow up your application and is seen only by authorised staff.')
      },
      lastPublish: daysAgo(4, 17)
    };

    var outbox = [];
    var db = { version: 3, refsV2: true, stepsV2: true, contactV1: true, createdAt: now.toISOString(), programs: programs, news: news, forms: forms, responses: responses, messages: messages, users: users, activity: activity, outbox: outbox, settings: settings };
    // confirmation emails for the most recent seeded responses
    ['v12', 'v11', 't7'].forEach(function (rid) {
      var r = db.responses.filter(function (x) { return x.id === rid; })[0];
      var f = db.forms.filter(function (x) { return x.id === r.formId; })[0];
      var m = buildMail(f, r, 'ar');
      m.at = r.createdAt; db.outbox.push(m); r.mailId = m.id;
    });
    return db;
  }

  /* ---------- helpers ---------- */
  function uid(p) { return (p || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function tx(obj, lang) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    return (obj[lang] && String(obj[lang]).trim()) ? obj[lang] : (obj.ar || obj.fr || '');
  }
  function hasLang(obj, lang) { return !!(obj && obj[lang] && String(obj[lang]).trim()); }

  var MONTHS = {
    ar: ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
  };
  function fmtDate(iso, lang) {
    if (!iso) return '';
    var d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso);
    if (isNaN(d)) return iso;
    var m = MONTHS[lang] || MONTHS.ar;
    return d.getDate() + ' ' + m[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtShort(iso) { if (!iso) return ''; var d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }
  function fmtTime(iso) { var d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }

  /* ---------- store ---------- */
  var db = null;
  var listeners = [];
  function load() {
    if (db) return db;
    try { var raw = localStorage.getItem(KEY); if (raw) db = JSON.parse(raw); } catch (e) { db = null; }
    if (db && db.version === 2) migrate2(db);
    if (!db || db.version !== 3) { db = seed(); persist(); }
    if (fixRefs(db) | fixSteps(db) | fixContact(db)) persist();
    return db;
  }
  /* v2 → v3: one banner becomes slides; the figures band is removed. Keeps everything else. */
  function migrate2(d) {
    var st = d.settings || {}, h = st.hero, fresh = seed().settings.slides;
    if (h) {
      fresh[0].title = h.title || fresh[0].title; fresh[0].text = h.text || fresh[0].text;
      fresh[0].btn1 = h.btn1 || fresh[0].btn1; fresh[0].btn2 = h.btn2 || fresh[0].btn2; fresh[0].image = h.image || null;
    }
    st.slides = st.slides || fresh; st.slideSeconds = st.slideSeconds || 7;
    delete st.hero; delete st.stats; delete st.impactImage;
    st.sections = (st.sections || []).filter(function (x) { return x.key !== 'stats'; });
    d.version = 3; d.settings = st; db = d; persist();
  }
  /* Client's numbering: volunteer CRZ → CRTZ, first-aid course TRN → APS. Renames saved records once. */
  function fixRefs(d) {
    if (d.refsV2) return false;
    var ren = { volunteer: ['CRZ', 'CRTZ'], 'firstaid-course': ['TRN', 'APS'] };
    Object.keys(ren).forEach(function (fid) {
      var a = ren[fid][0], b = ren[fid][1], f = (d.forms || []).filter(function (x) { return x.id === fid; })[0];
      if (!f || f.prefix !== a) return;
      f.prefix = b;
      var map = {};
      (d.responses || []).forEach(function (r) { if (r.formId === fid && r.ref && r.ref.indexOf(a + '-') === 0) { var nr = b + r.ref.slice(a.length); map[r.ref] = nr; r.ref = nr; } });
      var swap = function (o) { var t = JSON.stringify(o); Object.keys(map).forEach(function (k) { t = t.split(k).join(map[k]); }); return JSON.parse(t); };
      d.outbox = (d.outbox || []).map(function (m) { return m.formId === fid ? swap(m) : m; });
      d.activity = swap(d.activity || []);
    });
    d.refsV2 = true; return true;
  }
  /* Volunteers no longer sign the printed form: drop that from step 3 (only if the text is still the original). */
  function fixSteps(d) {
    if (d.stepsV2) return false;
    var st = d.settings && d.settings.volunteerPage && d.settings.volunteerPage.steps, x = st && st[2];
    var old = { ar: 'تحضر جلسة تعريفية، ثم توقّع استمارتك المطبوعة بالمقر', fr: 'Vous assistez à une séance d’accueil, puis signez votre fiche imprimée au local', en: 'You attend a welcome session, then sign your printed form at the office' };
    var nw = { ar: 'تحضر جلسة تعريفية بالمقر', fr: 'Vous assistez à une séance d’accueil au local', en: 'You attend a welcome session at the office' };
    if (x) Object.keys(old).forEach(function (k) { if (x[k] === old[k]) x[k] = nw[k]; });
    d.stepsV2 = true; return true;
  }
  /* The committee's real address replaces the placeholder (unless someone already typed another one). */
  function fixContact(d) {
    if (d.contactV1) return false;
    var c = d.settings && d.settings.contact;
    if (c && (!c.email || c.email === '[contact@…]')) c.email = 'contact@croissantrougezarzis.org';
    d.contactV1 = true; return true;
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) {
      alert((document.documentElement.lang === 'ar' ? 'مساحة التخزين في المتصفح ممتلئة. احذف بعض الصور أو أعد البيانات التجريبية.' : 'Le stockage du navigateur est plein. Supprimez des images ou réinitialisez les données de démo.'));
      return false;
    }
  }
  function save() { var ok = persist(); listeners.forEach(function (fn) { fn(); }); return ok; }
  function reset() { db = seed(); persist(); }
  window.addEventListener('storage', function (e) { if (e.key === KEY) { db = null; load(); listeners.forEach(function (fn) { fn(); }); } });

  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function form(id) { return byId(load().forms, id); }
  function responsesOf(formId) { return load().responses.filter(function (r) { return r.formId === formId; }); }
  function program(id) { return byId(load().programs, id); }

  function effectiveStatus(f) {
    if (!f) return 'hidden';
    if (f.status !== 'open') return f.status;
    if (f.autoDeadline && f.deadline) { var end = new Date(f.deadline + 'T23:59:59'); if (new Date() > end) return 'closed'; }
    if (f.autoFull && f.capacity > 0 && responsesOf(f.id).length >= f.capacity) return 'closed';
    return 'open';
  }

  function nextRef(prefix) {
    var max = 0;
    load().responses.forEach(function (r) { if (r.ref.indexOf(prefix + '-') === 0) { var n = parseInt(r.ref.slice(prefix.length + 1), 10); if (n > max) max = n; } });
    return prefix + '-' + String(max + 1).padStart(4, '0');
  }

  function fieldByRole(f, role) { for (var i = 0; i < f.fields.length; i++) if (f.fields[i].role === role) return f.fields[i]; return null; }
  function personName(f, r) {
    var n = fieldByRole(f, 'name'); if (n) return r.data[n.id] || '';
    var a = fieldByRole(f, 'firstName'), b = fieldByRole(f, 'lastName');
    return [a ? r.data[a.id] : '', b ? r.data[b.id] : ''].join(' ').trim();
  }
  function personEmail(f, r) { var e = fieldByRole(f, 'email'); return e ? (r.data[e.id] || '') : ''; }
  function personPhone(f, r) { var e = fieldByRole(f, 'phone'); return e ? (r.data[e.id] || '') : ''; }

  function fill(text, vars) {
    return String(text || '').replace(/\{([^{}]+)\}/g, function (all, k) { k = k.trim(); return vars.hasOwnProperty(k) ? vars[k] : all; });
  }
  function mailVars(f, r, lang) {
    var name = personName(f, r) || (lang === 'ar' ? '[الاسم]' : '[nom]');
    var title = tx(f.title, lang), when = tx(f.when, lang), place = tx(f.place, lang);
    return { 'الاسم': name, 'رقم_الطلب': r.ref, 'اسم_النموذج': title, 'الموعد': when, 'المكان': place,
      'nom': name, 'numero': r.ref, 'formulaire': title, 'date': when, 'lieu': place,
      'name': name, 'ref': r.ref, 'form': title, 'place': place };
  }
  function buildMail(f, r, lang, to) {
    var l = hasLang(f.mail.subject, lang) && hasLang(f.mail.body, lang) ? lang : 'ar';
    var vars = mailVars(f, r, l);
    return { id: uid('mail'), at: new Date().toISOString(), to: to || personEmail(f, r), lang: l, subject: fill(tx(f.mail.subject, l), vars), body: fill(tx(f.mail.body, l), vars),
      formId: f.id, responseId: r.id, ref: r.ref, test: false };
  }

  function submit(formId, data, lang) {
    var d = load(), f = form(formId);
    if (!f) throw new Error('form');
    if (f.kind !== 'volunteer' && effectiveStatus(f) !== 'open') return { closed: true };
    var r = { id: uid('r'), formId: formId, ref: nextRef(f.prefix), createdAt: new Date().toISOString(), status: 'new', note: '', lang: lang || 'ar', data: data, mailId: null };
    d.responses.push(r);
    var mail = null;
    if (f.mail && f.mail.on && personEmail(f, r)) { mail = buildMail(f, r, lang); d.outbox.push(mail); r.mailId = mail.id; }
    save();
    return { ref: r.ref, mailId: mail ? mail.id : null, responseId: r.id };
  }

  function addMessage(m) {
    var d = load();
    d.messages.unshift({ id: uid('m'), name: m.name, contact: m.contact, subject: m.subject, body: m.body, createdAt: new Date().toISOString(), status: 'new', read: false, archived: false, forward: '', note: '' });
    save();
  }

  function log(userId, text) { var d = load(); d.activity.unshift({ id: uid('a'), at: new Date().toISOString(), user: userId, text: text }); d.activity = d.activity.slice(0, 60); }

  /* image helper: shrink before storing (the browser has little room) */
  function shrinkImage(file, maxSide, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, (maxSide || 1400) / Math.max(img.width, img.height));
        var c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = function () { cb(null); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function src(u) { if (!u || /^(data:|https?:|\/|\.\.\/)/.test(u)) return u; return (window.CRZ_BASE || '') + u; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  window.CRZ = {
    load: load, save: save, reset: reset, onChange: function (fn) { listeners.push(fn); },
    tx: tx, hasLang: hasLang, fmtDate: fmtDate, fmtShort: fmtShort, fmtTime: fmtTime, uid: uid, esc: esc,
    byId: byId, form: form, program: program, responsesOf: responsesOf, effectiveStatus: effectiveStatus,
    nextRef: nextRef, submit: submit, addMessage: addMessage, buildMail: buildMail, fill: fill, mailVars: mailVars,
    personName: personName, personEmail: personEmail, personPhone: personPhone, fieldByRole: fieldByRole,
    log: log, shrinkImage: shrinkImage, L: L, src: src
  };
})();

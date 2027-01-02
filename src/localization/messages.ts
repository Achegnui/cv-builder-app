export type Language = 'English' | 'Français';

const frenchMessages: Record<string, string> = {
  'Job tracker': 'Suivi des candidatures',
  'Open job tracker': 'Ouvrir le suivi des candidatures',
  'Open job tracker details': 'Ouvrir les détails du suivi',
  'saved jobs': 'offres enregistrées',
  All: 'Tous',
  Saved: 'Enregistrée',
  Applied: 'Postulée',
  Interview: 'Entretien',
  Offer: 'Offre',
  Rejected: 'Rejetée',
  'No jobs in this status': 'Aucune offre avec ce statut',
  'Saved jobs will appear here.': 'Les offres enregistrées apparaîtront ici.',
  'Loading…': 'Chargement…',
  'Could not load jobs. Please try again.': 'Impossible de charger les offres. Réessayez.',
  Overdue: 'En retard',
  'Follow-up': 'Relance',
  'Job details': 'Détails de l’offre',
  'Job not found.': 'Offre introuvable.',
  Status: 'Statut',
  'Applied on': 'Postulée le',
  'Follow-up on': 'Relance le',
  Notes: 'Notes',
  'Company name must be 120 characters or fewer.':
    'Le nom de l’entreprise doit contenir au maximum 120 caractères.',
  'Enter dates as YYYY-MM-DD.': 'Saisissez les dates au format AAAA-MM-JJ.',
  'Could not update job.': 'Impossible de mettre à jour l’offre.',
  'Could not delete job.': 'Impossible de supprimer l’offre.',
  'Delete job': 'Supprimer l’offre',
  'Delete job?': 'Supprimer l’offre ?',
  'This deletes the saved job and its tracking details.':
    'Cela supprime l’offre enregistrée et ses détails de suivi.',
  'Cover letters': 'Lettres de motivation',
  'New cover letter': 'Nouvelle lettre de motivation',
  'Edit cover letter': 'Modifier la lettre de motivation',
  'Cover letter': 'Lettre de motivation',
  'My cover letters': 'Mes lettres de motivation',
  'View and manage saved cover letters': 'Voir et gérer les lettres de motivation enregistrées',
  'Write a cover letter': 'Rédiger une lettre de motivation',
  'Saved job': 'Emploi enregistré',
  'Generate draft': 'Générer le brouillon',
  'Generating…': 'Génération…',
  'Draft generated. Review it before saving.': 'Brouillon généré. Vérifiez-le avant de l’enregistrer.',
  'Choose a saved job and CV.': 'Choisissez un emploi enregistré et un CV.',
  'You have reached your daily cover letter limit.': 'Vous avez atteint votre limite quotidienne de lettres de motivation.',
  'Could not draft cover letter. Please try again.': 'Impossible de rédiger la lettre de motivation. Réessayez.',
  'Add a title and body before saving.': 'Ajoutez un titre et un texte avant l’enregistrement.',
  'Saved.': 'Enregistré.',
  'Could not save cover letter.': 'Impossible d’enregistrer la lettre de motivation.',
  'Delete': 'Supprimer',
  'Delete cover letter?': 'Supprimer la lettre de motivation ?',
  'Could not delete cover letter.': 'Impossible de supprimer la lettre de motivation.',
  'Export PDF': 'Exporter en PDF',
  'Print dialog opened. Choose Save as PDF.': 'La boîte de dialogue d’impression est ouverte. Choisissez Enregistrer en PDF.',
  'PDF generated. Choose Share.': 'PDF généré. Choisissez Partager.',
  'Could not create the PDF.': 'Impossible de créer le PDF.',
  'Share cover letter': 'Partager la lettre de motivation',
  'Could not share the PDF.': 'Impossible de partager le PDF.',
  'Body': 'Corps',
  'Draft a tailored letter for a saved job': 'Rédiger une lettre adaptée à un emploi enregistré',
  'AI estimate': 'Estimation par l’IA',
  'Basic keyword estimate': 'Estimation par mots-clés de base',
  'Add the job description to compare': 'Ajoutez la description du poste pour comparer',
  'Your CVs have the same content. Use Choose content to make them differ.': 'Vos CV ont le même contenu. Utilisez Choisir le contenu pour les différencier.',

  'Toggle theme': 'Basculer le thème',
  'Dark mode': 'Mode sombre',
  'Light mode': 'Mode clair',
  'Theme': 'Thème',

  'Edit item': 'Modifier l’élément',
  'Save to phone': 'Enregistrer sur le téléphone',
  'Share': 'Partager',
  'PDF saved to phone.': 'PDF enregistré sur le téléphone.',
  'Folder access permission cancelled or denied.': 'Autorisation d’accès au dossier annulée ou refusée.',
  'Folder access permission lost or denied.': 'Autorisation d’accès au dossier perdue ou refusée.',
  'Could not save PDF to phone. Please try again.': 'Impossible d’enregistrer le PDF sur le téléphone. Réessayez.',
  'Improve with AI': 'Améliorer avec l’IA',
  'Use this': 'Utiliser ceci',
  'Keep mine': 'Conserver le mien',
  'Tips:': 'Conseils :',
  'AI Suggestion': 'Suggestion de l’IA',
  'PDF generated. Choose Save to phone or Share.': 'PDF généré. Choisissez Enregistrer sur le téléphone ou Partager.',
  'Edit profile information': 'Modifier les informations du profil',
  'Download PDF export for this CV': 'Télécharger l’export PDF de ce CV',
  'No file provided. Please choose a file or take a photo.': 'Aucun fichier fourni. Veuillez choisir un fichier ou prendre une photo.',
  'That file is over 5 MB. Please choose a smaller file.': 'Ce fichier dépasse 5 Mo. Veuillez choisir un fichier plus petit.',
  'Please choose a valid PDF, Word, JPEG, or PNG file.': 'Veuillez choisir un fichier PDF, Word, JPEG ou PNG valide.',
  'Please log in again.': 'Veuillez vous reconnecter.',
  'Network error. Please check your connection and try again.': 'Erreur réseau. Veuillez vérifier votre connexion et réessayer.',
  'Could not read that file. Please try again.': 'Impossible de lire ce fichier. Veuillez réessayer.',
  'Reading your CV to find facts…': 'Lecture de votre CV pour trouver des faits…',

  'Upload failed. Try again.': 'Échec du téléversement. Réessayez.',
  'Retry': 'Réessayer',
  'Remove photo': 'Supprimer la photo',
  'Remove photo?': 'Supprimer la photo ?',
  'Are you sure you want to remove your profile photo?': 'Voulez-vous vraiment supprimer votre photo de profil ?',
  'Open settings': 'Ouvrir les paramètres',
  'Honest CVs for any country': 'Des CV honnêtes pour chaque pays',
  'One profile. Every CV format.': 'Un profil. Tous les formats de CV.',
  'Enter your details once. We adapt the format and check for mistakes.':
    'Saisissez vos informations une fois. Nous adaptons le format et vérifions les erreurs.',
  'Region switch': 'Choix de la région',
  'US, UK, German, academic': 'États-Unis, Royaume-Uni, Allemagne, académique',
  'Honest AI': 'Une IA honnête',
  'Only uses facts you entered': 'Utilise uniquement les faits que vous avez saisis',
  'CV Doctor': 'Docteur CV',
  'Catches errors before you apply': 'Repère les erreurs avant vos candidatures',
  'Get started': 'Commencer',
  'Log in': 'Se connecter',
  'Create your account': 'Créer votre compte',
  Email: 'Adresse e-mail',
  Password: 'Mot de passe',
  'At least 8 characters': 'Au moins 8 caractères',
  'Type it again': 'Saisissez-le à nouveau',
  'Already have an account? ': 'Vous avez déjà un compte ? ',
  'Welcome back': 'Ravi de vous revoir',
  'Your password': 'Votre mot de passe',
  'Forgot password?': 'Mot de passe oublié ?',
  'New here? ': 'Nouveau ici ? ',
  'Create an account': 'Créer un compte',
  'Creating account…': 'Création du compte…',
  'Logging in…': 'Connexion…',
  'Sending…': 'Envoi…',
  'Demo account only. Your password is never saved.':
    'Compte de démonstration uniquement. Votre mot de passe ne sera jamais enregistré.',
  'Demo login works only with an email registered on this device.':
    'La connexion de démonstration fonctionne uniquement avec une adresse enregistrée sur cet appareil.',
  'Show password': 'Afficher le mot de passe',
  'Hide password': 'Masquer le mot de passe',
  'Enter at least 2 characters.': 'Saisissez au moins 2 caractères.',
  'Password must be at least 8 characters.': 'Le mot de passe doit contenir au moins 8 caractères.',
  'Confirm your password.': 'Confirmez votre mot de passe.',
  'Passwords do not match.': 'Les mots de passe ne correspondent pas.',
  'No account was found for this email on this device.':
    'Aucun compte associé à cette adresse n’a été trouvé sur cet appareil.',
  'We could not create your account. Please try again.':
    'Impossible de créer votre compte. Réessayez.',
  'We could not log you in. Please try again.': 'Impossible de vous connecter. Réessayez.',
  'We could not prepare the reset email. Please try again.':
    'Impossible de préparer l’e-mail de réinitialisation. Réessayez.',
  'Confirm your email': 'Confirmez votre adresse e-mail',
  'Enter your code': 'Saisissez votre code',
  'We sent a 6-digit code to ': 'Un code à 6 chiffres a été envoyé à ',
  '. It works for 10 minutes.': '. Il est valide pendant 10 minutes.',
  ', we sent a 6-digit code. It works for 10 minutes.':
    ', nous avons envoyé un code à 6 chiffres. Il est valide pendant 10 minutes.',
  'VERIFICATION CODE': 'CODE DE VÉRIFICATION',
  'RESET CODE': 'CODE DE RÉINITIALISATION',
  'Verification code, 6 digits': 'Code de vérification, 6 chiffres',
  'That code is wrong or has expired. Check it and try again.':
    'Ce code est incorrect ou a expiré. Vérifiez-le et réessayez.',
  'Please wait a moment before asking again.':
    'Veuillez patienter un instant avant de réespérer.',
  'Enter the code we sent, or ask for a new one.':
    'Saisissez le code que nous avons envoyé ou demandez-en un nouveau.',
  'No code? Check spam, resend, or ': 'Pas de code ? Vérifiez le spam, renvoyez ou ',
  'log in instead.': 'connectez-vous.',
  'Send a new code': 'Envoyer un nouveau code',
  'Send code': 'Envoyer le code',
  'Verify code': 'Vérifier le code',
  'Resend code': 'Renvoyer le code',
  'Enter your reset code': 'Saisissez votre code de réinitialisation',
  'If an account exists for ': 'Si un compte existe pour ',
  'Check your spam folder if you do not see it.': 'Vérifiez votre dossier de spam si vous ne le voyez pas.',
  'Resend email': 'Renvoyer l’e-mail',
  'Use a different email': 'Utiliser une autre adresse e-mail',
  'Email confirmed': 'E-mail confirmé',
  'Your account is ready. Next, tell us a little about you so every CV starts filled in.':
    'Votre compte est prêt. Ensuite, parlez-nous un peu de vous pour que chaque CV commence pré-rempli.',
  'Set a new password': 'Définir un nouveau mot de passe',
  'Choose a password different from your old one': 'Choisissez un mot de passe différent de l’ancien',
  'You already have an active pass.': 'Vous avez déjà un pass actif.',
  'Renew': 'Renouveler',
  'Your pass is active until ': 'Votre pass est actif jusqu’au ',
  'Your pass expires soon. Renew your pass.': 'Votre pass expire bientôt. Renouvelez votre pass.',
  'New password': 'Nouveau mot de passe',
  'Confirm new password': 'Confirmer le nouveau mot de passe',
  'Use at least 8 characters, with letters and numbers.': 'Utilisez au moins 8 caractères, avec des lettres et des chiffres.',
  'Save new password': 'Enregistrer le nouveau mot de passe',
  'Password updated. Log in with your new password.': 'Mot de passe mis à jour. Connectez-vous avec votre nouveau mot de passe.',
  'This link has expired': 'Ce lien a expiré',
  'This code has expired': 'Ce code a expiré',
  'Codes work once and only for a short time. Ask for a new one.':
    'Les codes ne fonctionnent qu’une seule fois et pour une courte durée. Demandez-en un nouveau.',
  'Links work once and only for a short time. Ask for a new one.':
    'Les liens ne fonctionnent qu’une seule fois et pour une courte durée. Demandez-en un nouveau.',
  'Send a new link': 'Envoyer un nouveau lien',
  'Please confirm your email first': 'Veuillez d’abord confirmer votre adresse e-mail',
  'Verification email resent.': 'E-mail de vérification renvoyé.',
  'Password must be at least 8 characters and contain letters and numbers.':
    'Le mot de passe doit contenir au moins 8 caractères et inclure des lettres et des chiffres.',
  'Passwords must match.': 'Les mots de passe doivent correspondre.',
  'Check your email': 'Consultez votre messagerie',
  'Open email app': 'Ouvrir l’application e-mail',
  'Resend link': 'Renvoyer le lien',
  'In the full app, we would send a reset link to ': 'Dans l’application complète, un lien serait envoyé à ',
  'your email address': 'votre adresse e-mail',
  'This is a local demo. No reset email has been sent.':
    'Ceci est une démo locale. Aucun e-mail de réinitialisation n’a été envoyé.',
  'An email address was not provided. Go back and try again.':
    'Aucune adresse e-mail fournie. Revenez en arrière et réessayez.',
  'No email app is available on this device.':
    'Aucune application e-mail n’est disponible sur cet appareil.',
  'Your saved account could not be loaded. Please try again.':
    'Impossible de charger votre compte enregistré. Réessayez.',
  'Sign up': "S'inscrire",
  or: 'ou',
  'Continue with phone number': 'Continuer avec un numéro de téléphone',
  'We never store your CV text in logs.': "Le texte de votre CV n'est jamais enregistré dans les journaux.",
  'Reset your password': 'Réinitialiser votre mot de passe',
  'Enter your email and we will send a secure link.':
    'Saisissez votre adresse e-mail pour recevoir un lien sécurisé.',
  'Send reset link': 'Envoyer le lien de réinitialisation',
  'Back to log in': 'Retour à la connexion',
  'Choose your language': 'Choisissez votre langue',
  'CV conventions follow your choice.': 'Les conventions du CV suivent votre choix.',
  'Your profile adapts to each one. Conventions vary by employer.':
    'Votre profil s’adapte à chacun. Les conventions varient selon les employeurs.',
  'No photo or birth date; Letter page.': 'Pas de photo ni de date de naissance ; format Letter.',
  'Keep it concise; include a photo only if asked.':
    'Restez concis ; ajoutez une photo uniquement si elle est demandée.',
  'Include a photo and personal details if relevant.':
    'Ajoutez une photo et des informations personnelles si nécessaire.',
  'Use a standard structure with clear sections.':
    'Utilisez une structure standard avec des rubriques claires.',
  'Lead with education, research, and publications.':
    'Mettez en avant la formation, la recherche et les publications.',
  'Highlight tools, projects, and measurable impact.':
    'Mettez en avant les outils, les projets et les résultats mesurables.',
  'You can change this later in Settings.': 'Vous pourrez modifier ce choix dans les paramètres.',
  'Saving…': 'Enregistrement…',
  Continue: 'Continuer',
  'Your saved language could not be loaded. Please try again.':
    'Impossible de charger votre langue enregistrée. Réessayez.',
  'Your language could not be saved. Please try again.':
    "Impossible d'enregistrer votre langue. Réessayez.",
  'Your email is not available in this local demo.':
    "Votre adresse e-mail n'est pas disponible dans cette démo locale.",
  'Good morning': 'Bonjour',
  'Good afternoon': 'Bon après-midi',
  'Good evening': 'Bonsoir',
  'Your CV health': 'État de votre CV',
  'out of 100': 'sur 100',
  'out of 100. Tap to see why.': 'sur 100. Touchez pour voir pourquoi.',
  'Open CV Doctor': 'Ouvrir le Docteur CV',
  'Open issue details': 'Ouvrir le détail du problème',
  CVs: 'CV',
  'Vault facts': 'Faits du coffre',
  'Check a job posting': "Analyser une offre d'emploi",
  'See matches and gaps': 'Voir les correspondances et les écarts',
  'Practice an interview': "S'entraîner à un entretien",
  'Answer scripted questions in your own words': 'Répondez aux questions guidées avec vos propres mots',
  'Fix next': 'Prochaine correction',
  'Your profile': 'Votre profil',
  'Getting started': 'Pour commencer',
  'Fill in sections to build a stronger profile.': 'Complétez les sections pour enrichir votre profil.',
  'Your profile sections are ready.': 'Les sections de votre profil sont prêtes.',
  Complete: 'Terminé',
  'To do': 'À faire',
  'Go to My CVs': 'Aller à mes CV',
  'Design and export': 'Mise en page et export',
  'Create a new CV': 'Créer un nouveau CV',
  'My CVs': 'Mes CV',
  'No CVs yet. Create your first CV.': 'Aucun CV pour le moment. Créez votre premier CV.',
  'Create your first CV to see it here.': 'Créez votre premier CV pour le voir ici.',
  Healthy: 'En bon état',
  'In progress': 'En cours',
  format: 'format',
  'Edited today': "Modifié aujourd'hui",
  'Edited 2 days ago': 'Modifié il y a 2 jours',
  'Edited last week': 'Modifié la semaine dernière',
  'Edited just now': "Modifié à l'instant",
  'Pick a format': 'Choisir un format',
  'Choose a country format for your CV.': 'Choisissez le format de pays de votre CV.',
  'Start with a profile': 'Commencer par un profil',
  'US CV': 'CV américain',
  'UK CV': 'CV britannique',
  'German CV': 'CV allemand',
  'Europass CV': 'CV Europass',
  'Academic CV': 'CV académique',
  'Technical CV': 'CV technique',
  'Personal info': 'Informations personnelles',
  'Name, contact, links': 'Nom, coordonnées, liens',
  Summary: 'Résumé',
  'Your professional introduction': 'Votre présentation professionnelle',
  Experience: 'Expérience',
  'Roles and results': 'Postes et résultats',
  Education: 'Formation',
  'Degree and school': 'Diplôme et établissement',
  Skills: 'Compétences',
  'Grouped skills': 'Compétences par catégorie',
  Projects: 'Projets',
  'Stack, link and results': 'Technologies, lien et résultats',
  'More sections': 'Autres rubriques',
  'Certifications, awards and more': 'Certifications, prix et autres',
  'of 7 sections': 'sur 7 rubriques',
  'Full name': 'Nom complet',
  'Your full name': 'Votre nom complet',
  Phone: 'Téléphone',
  Location: 'Lieu',
  'City, country': 'Ville, pays',
  'LinkedIn or portfolio': 'LinkedIn ou portfolio',
  'Use the name you want employers to see.': 'Utilisez le nom que vous souhaitez présenter aux employeurs.',
  Save: 'Enregistrer',
  'Two to three lines that say who you are and what you offer.':
    'Deux ou trois lignes pour présenter votre profil et vos atouts.',
  'Your summary': 'Votre résumé',
  'Write in your own words': 'Rédigez avec vos propres mots',
  'Need a starting point?': 'Besoin d’un point de départ ?',
  'Use facts already in your vault. Review the draft before saving.':
    'Utilisez les faits de votre coffre. Relisez le brouillon avant de l’enregistrer.',
     'Use my facts': 'Utiliser mes faits',
   'Write with AI': 'Rédiger avec l’IA',
   'Writing…': 'Rédaction…',
   'Your verified facts are sent to Google’s Gemini to write the draft.':
     'Vos faits vérifiés sont envoyés à Gemini de Google pour rédiger le brouillon.',
   'AI draft limit reached. Please try again later.':
     'Limite de demandes d’IA atteinte. Veuillez réessayer plus tard.',
   'AI service is busy. Please try again.':
     'Le service d’IA est occupé. Veuillez réessayer.',
   'Could not generate summary draft. Please try again.':
     'Impossible de générer le résumé. Veuillez réessayer.',
   'You already have text in your summary. Do you want to replace it with the AI-generated draft?':
     'Votre résumé contient déjà du texte. Souhaitez-vous le remplacer par le brouillon généré par l’IA ?',
  'No roles yet. Add one to show your experience.': 'Aucun poste pour le moment. Ajoutez-en un pour présenter votre expérience.',
  'Use the arrows to reorder roles. Newest first works well.':
    'Utilisez les flèches pour réorganiser les postes. Commencez par le plus récent.',
  'Add role': 'Ajouter un poste',
  'Edit role': 'Modifier le poste',
  'This role could not be found.': 'Ce poste est introuvable.',
  'Back to profile': 'Retour au profil',
  'Job title': 'Intitulé du poste',
  Title: 'Intitulé',
  Company: 'Entreprise',
  Start: 'Début',
  End: 'Fin',
  Present: 'En cours',
  'Result or contribution': 'Résultat ou contribution',
  'What you did and the result': 'Vos actions et leur résultat',
  'Save role': 'Enregistrer le poste',
  Degree: 'Diplôme',
  'B.Eng. or similar': 'Diplôme d’ingénieur ou équivalent',
  School: 'Établissement',
  'School name': "Nom de l'établissement",
  Classification: 'Mention',
  'Upper division': 'Mention',
  GPA: 'Moyenne',
  'Add a grade or classification if it applies.': 'Ajoutez une moyenne ou une mention si nécessaire.',
  'No skills added': 'Aucune compétence ajoutée',
  'Add to group': 'Ajouter à un groupe',
  'Add a skill': 'Ajouter une compétence',
  'Type a skill': 'Saisissez une compétence',
  'Add skill': 'Ajouter',
  Frontend: 'Développement front-end',
  'Backend and data': 'Back-end et données',
  Mobile: 'Mobile',
  Other: 'Autre',
  'Edit project': 'Modifier le projet',
  'Add project': 'Ajouter un projet',
  'Project name': 'Nom du projet',
  Stack: 'Technologies',
  'Project link': 'Lien du projet',
  'One result': 'Un résultat',
  'What changed because of this project?': 'Quel a été le résultat du projet ?',
  'Each project needs a stack, a link and one result.':
    'Chaque projet doit indiquer les technologies, un lien et un résultat.',
  'No projects yet. Add one with a clear result.': 'Aucun projet pour le moment. Ajoutez-en un avec un résultat précis.',
  Cancel: 'Annuler',
  Remove: 'Supprimer',
  'Add only what helps this CV. Separate items with a comma or a new line.':
    'Ajoutez uniquement ce qui est utile à ce CV. Séparez les éléments par des virgules ou des retours à la ligne.',
  Certifications: 'Certifications',
  Awards: 'Prix et distinctions',
  Languages: 'Langues',
  Publications: 'Publications',
  Grants: 'Bourses',
  'Pick a look. You can switch any time.': 'Choisissez un style. Vous pourrez le modifier à tout moment.',
  Templates: 'Modèles',
  Classic: 'Classique',
  Modern: 'Moderne',
  Compact: 'Compact',
  Academic: 'Académique',
  Selected: 'Sélectionné',
  'Tap to select': 'Touchez pour sélectionner',
  'Every template has an ATS-safe version.': 'Chaque modèle comprend une version compatible avec les logiciels ATS.',
  'Use template': 'Utiliser ce modèle',
  Style: 'Style',
  'Paper size': 'Format de papier',
  'Accent color': 'Couleur d’accent',
  Teal: 'Sarcelle',
  Ink: 'Encre',
  Orange: 'Orange',
  Plain: 'Sobre',
  Spacing: 'Espacement',
  Comfortable: 'Aéré',
  'Black-only export': 'Impression en noir et blanc',
  'Plain print, no color': 'Impression simple, sans couleur',
  On: 'Activé',
  Off: 'Désactivé',
  'See preview': 'Voir l’aperçu',
  Preview: 'Aperçu',
  'US CVs usually leave out a photo and date of birth. Both are hidden here.':
    'Les CV américains omettent généralement la photo et la date de naissance. Elles sont masquées ici.',
  'UK CVs generally leave out a photo and date of birth. Both are hidden here.':
    'Les CV britanniques omettent généralement la photo et la date de naissance. Elles sont masquées ici.',
  'Photo and date of birth are shown in this preview. Include personal details only when appropriate for the role.':
    'La photo et la date de naissance apparaissent dans cet aperçu. N’incluez ces informations que si le poste le justifie.',
  'Continue to export': 'Continuer vers l’export',
  Export: 'Exporter',
  '1 placeholder left': '1 information manquante',
  'Add your phone number in Personal info before exporting.':
    'Ajoutez votre numéro de téléphone dans vos informations personnelles avant l’export.',
  'Add phone number': 'Ajouter un numéro de téléphone',
  'Remote junior dev': 'Développeur junior à distance',
  'Download PDF': 'Télécharger le PDF',
  'Download Word': 'Télécharger le document Word',
  'CV downloads are coming soon.': 'Le téléchargement des CV sera bientôt disponible.',
  'Creating Word document…': 'Création du document Word…',
  'Word document generated. Choose Save to phone or Share.':
    'Document Word généré. Choisissez Enregistrer sur le téléphone ou Partager.',
  'Word document saved to phone.': 'Document Word enregistré sur le téléphone.',
  'Could not save the Word document to phone. Please try again.':
    'Impossible d’enregistrer le document Word sur le téléphone. Réessayez.',
  'Word document ready to share.': 'Le document Word est prêt à être partagé.',
  'Could not share the Word document. Please try again.':
    'Impossible de partager le document Word. Réessayez.',
  'Could not create or share the Word document. Please try again.':
    'Impossible de créer ou de partager le document Word. Réessayez.',
  'Exports are unlocked.': 'Les exports sont activés.',
  'Free exports carry a watermark.': 'Les exports gratuits comportent un filigrane.',
  'Share PDF': 'Partager le PDF',
  'Creating PDF…': 'Création du PDF…',
  'PDF ready to share.': 'Le PDF est prêt à être partagé.',
  'Print dialog opened. Choose Save as PDF to create a file.':
    'La fenêtre d’impression est ouverte. Choisissez « Enregistrer au format PDF ».',
  'File sharing is not available on this device.': 'Le partage de fichiers n’est pas disponible sur cet appareil.',
  'Could not create or share the PDF. Please try again.':
    'Impossible de créer ou de partager le PDF. Réessayez.',
  'Share your CV': 'Partager votre CV',
  'Your name': 'Votre nom',
  'Add your contact details': 'Ajoutez vos coordonnées',
  Photo: 'Photo',
  'Date of birth: not provided': 'Date de naissance : non renseignée',
  SUMMARY: 'RÉSUMÉ',
  EXPERIENCE: 'EXPÉRIENCE',
  SKILLS: 'COMPÉTENCES',
  'Your professional summary appears here.': 'Votre résumé professionnel apparaîtra ici.',
  'Your experience appears here.': 'Votre expérience apparaîtra ici.',
  'Your skills appear here.': 'Vos compétences apparaîtront ici.',
  'CV BUILDER - FREE': 'CV BUILDER - GRATUIT',
  'Payment confirmed': 'Paiement confirmé',
  'Your export is unlocked. A receipt was sent to your email.':
    'Votre export est activé. Un reçu a été envoyé à votre adresse e-mail.',
  'One-time pass': 'Accès unique',
  'No auto-renewal. Paid with mobile money.': 'Aucun renouvellement automatique. Paiement par argent mobile.',
  'Download CV': 'Télécharger le CV',
  'Back to home': 'Retour à l’accueil',
  'Your profile looks good': 'Votre profil semble en bon état',
  'Add experience and education to check them for common issues.':
    'Ajoutez une expérience et une formation pour détecter les problèmes courants.',
  'Open Evidence Vault': 'Ouvrir le coffre de preuves',
  'Dates are valid': 'Les dates sont valides',
  'No overlaps or impossible dates': 'Aucun chevauchement ni date impossible',
  'Your vault is empty. Add a fact you can stand behind.':
    'Votre coffre est vide. Ajoutez un fait que vous pouvez justifier.',
  'Evidence vault': 'Coffre de preuves',
  'Facts the AI is allowed to use. Verified means you confirmed it.':
    'Faits que l’IA peut utiliser. « Vérifié » signifie que vous les avez confirmés.',
  'Add a fact': 'Ajouter un fait',
  Verified: 'Vérifié',
  Unverified: 'Non vérifié',
  'Add a number, tool or result you can stand behind.':
    'Ajoutez un chiffre, un outil ou un résultat que vous pouvez justifier.',
  'What is it?': 'De quoi s’agit-il ?',
  'e.g. Monthly users': 'Ex. : utilisateurs par mois',
  Value: 'Valeur',
  'Unit, optional': 'Unité (facultatif)',
  users: 'utilisateurs',
  'Where did it happen?': 'Où cela s’est-il passé ?',
  'Project or role': 'Projet ou poste',
  'Save fact': 'Enregistrer le fait',
  'Match report': 'Rapport de correspondance',
  'Paste a job posting to see its evidence-backed match report.':
    'Collez une offre d’emploi pour consulter les correspondances et leurs preuves.',
  'Paste a job posting': 'Coller une offre d’emploi',
  'Local keyword comparison · evidence shown for each word':
    'Comparaison locale des mots-clés · preuves présentées pour chaque terme',
  'No matching evidence in your profile or verified vault.':
    'Aucune preuve correspondante dans votre profil ou votre coffre vérifié.',
  'No keywords in this group.': 'Aucun mot-clé dans ce groupe.',
  'No keywords were found in this posting to compare.':
    'Aucun mot-clé à comparer dans cette offre.',
  'See fit check': 'Voir l’évaluation de compatibilité',
  'Start with a job posting to calculate a local fit estimate.':
    'Commencez par une offre d’emploi pour calculer une estimation locale.',
  'Fit check': 'Évaluation de compatibilité',
  'honest estimate': 'estimation honnête',
  'Estimate from local keyword matches': 'Estimation basée sur les mots-clés locaux',
  'Best next step': 'Prochaine étape conseillée',
  'Worth applying?': 'Cela vaut-il la peine de postuler ?',
  'Tailor my CV': 'Adapter mon CV',
  Before: 'Avant',
  After: 'Après',
  'No CV text saved yet.': 'Aucun texte de CV enregistré.',
  'Verified vault fact:': 'Fait vérifié du coffre :',
  Accept: 'Accepter',
  Reject: 'Refuser',
  'Next change': 'Modification suivante',
  'Analyze a job posting before tailoring your CV.':
    'Analysez une offre d’emploi avant d’adapter votre CV.',
  'Changes use only facts from your vault.': 'Les modifications utilisent uniquement les faits de votre coffre.',
  'Accepted · saved to CV text': 'Acceptée · enregistrée dans le CV',
  'Rejected · CV text kept': 'Refusée · texte du CV conservé',
  'Job description': 'Description du poste',
  'Paste the full posting here': 'Collez l’offre complète ici',
  'Analyze match': 'Analyser la correspondance',
  'Coach': 'Coach',
  Review: 'Révision',
  'Answer a scripted question to see your review.':
    'Répondez à une question guidée pour consulter votre révision.',
  'Your answer': 'Votre réponse',
  'I ask and review. You write your own answers.':
    'Je pose les questions et je fais la révision. Vous rédigez vos réponses.',
  'Type your answer': 'Rédigez votre réponse',
  Send: 'Envoyer',
  'You have answered the scripted questions.': 'Vous avez répondu aux questions guidées.',
  'Review answers': 'Réviser les réponses',
  'Start again': 'Recommencer',
  'Try again': 'Réessayer',
  'Result is missing': 'Résultat manquant',
  'Say what changed because of your work.': 'Expliquez ce qui a changé grâce à votre travail.',
  'Result included': 'Résultat indiqué',
  'Tell me about a time you led a team on a project.':
    'Parlez-moi d’une fois où vous avez dirigé une équipe sur un projet.',
  'What was your goal, and what changed because of your work?':
    'Quel était votre objectif et qu’est-ce qui a changé grâce à votre travail ?',
  'Write your own answer before continuing.': 'Rédigez votre propre réponse avant de continuer.',
  'Keep the key situation, action, and outcome; remove extra detail.':
    'Gardez la situation, les actions et le résultat essentiels ; retirez les détails superflus.',
  'Fair pricing': 'Tarification équitable',
  'Plans': 'Forfaits',
  'Choose Free or Pro. Pro passes end on their own. No automatic renewal.':
    'Choisissez Gratuit ou Pro. Les pass Pro prennent fin seuls. Aucun renouvellement automatique.',
  '0 XAF': '0 XAF',
  'Build CVs and save jobs': 'Créer des CV et enregistrer des offres',
  'Free PDF footer': 'Pied de page PDF Gratuit',
  'No watermark': 'Sans filigrane',
  'No automatic renewal. This Pro pass ends on its own.':
    'Aucun renouvellement automatique. Ce pass Pro prend fin seul.',
  'Unlimited CVs and saved jobs': 'CV illimités et offres enregistrées',
  'More AI use': 'Utilisation accrue de l’IA',
  'Claude writing — Coming soon': 'Rédaction avec Claude — bientôt disponible',
  'Cover letters — Coming soon': 'Lettres de motivation — bientôt disponible',
  'Share link — Coming soon': 'Lien de partage — bientôt disponible',
  'Share link': 'Lien de partage',
  'Create a public link for this CV': 'Créer un lien public pour ce CV',
  'Public CV link': 'Lien public du CV',
  'Pro feature': 'Fonctionnalité Pro',
  'Upgrade to create and enable public CV share links.':
    'Passez à Pro pour créer et activer les liens publics de CV.',
  'Public access': 'Accès public',
  'Anyone with this link can view the enabled CV, even without a CV Builder account.':
    'Toute personne disposant de ce lien peut consulter le CV activé, sans compte CV Builder.',
  'The link is enabled.': 'Le lien est activé.',
  'The link is disabled.': 'Le lien est désactivé.',
  'Include your account email.': 'Inclure l’adresse e-mail de votre compte.',
  'Include the phone saved in your profile.': 'Inclure le téléphone enregistré dans votre profil.',
  'Show email': 'Afficher l’e-mail',
  'Show phone': 'Afficher le téléphone',
  'New link': 'Nouveau lien',
  'Coming soon': 'Bientôt disponible',
  '30 days': '30 jours',
  '90 days': '90 jours',
  'Upgrade': 'Passer à Pro',
  'Pro plan': 'Forfait Pro',
  'Your Pro plan expires soon': 'Votre forfait Pro expire bientôt',
  'Free PDFs include a small “Made with CV Builder” footer.':
    'Les PDF gratuits incluent un petit pied de page « Made with CV Builder ».',
  'Made with CV Builder': 'Créé avec CV Builder',
  'Pro active until': 'Pro actif jusqu’au',
  'You have reached the Free plan limit for CVs. Upgrade to create more CVs.':
    'Vous avez atteint la limite du forfait Gratuit pour les CV. Passez à Pro pour créer plus de CV.',
  'You have reached the Free plan limit for saved jobs. Upgrade to save more jobs.':
    'Vous avez atteint la limite du forfait Gratuit pour les offres enregistrées. Passez à Pro pour en enregistrer plus.',
  'You have reached the AI limit. Upgrade for more AI use.':
    'Vous avez atteint la limite d’IA. Passez à Pro pour utiliser davantage l’IA.',
  '30-day pass': 'Pass 30 jours',
  'Pay once for 30 days. It ends on its own. No automatic renewal.': 'Payez une seule fois pour 30 jours. Il se termine tout seul. Pas de renouvellement automatique.',
  'PDF exports with no watermark': 'Exports PDF sans filigrane',
  'We remind you 7 days before it ends': 'Nous vous rappelons 7 jours avant la fin',
  'Get a 30-day pass': 'Obtenir un pass 30 jours',
  'You approve the payment on your phone. We never charge you again unless you buy another pass.': 'Vous approuvez le paiement sur votre téléphone. Nous ne vous facturons plus jamais à moins d’acheter un autre pass.',
  'Approve on your phone': 'Approuvez sur votre téléphone',
  'Look for the prompt on your phone.': 'Recherchez l’invite sur votre téléphone.',
  'Enter your mobile money PIN to approve.': 'Entrez votre code PIN mobile money pour approuver.',
  'Come back here. This screen updates itself.': 'Revenez ici. Cet écran se met à jour automatiquement.',
  'Waiting for approval. Please do not close the app.': 'En attente d’approbation. Ne fermez pas l’application.',
  'The request expired or was declined. If money left your account, contact support with the reference below.': 'La demande a expiré ou a été refusée. Si de l’argent a quitté votre compte, contactez le support avec la référence ci-dessous.',
  'Change number': 'Changer de numéro',
  'Your pass is active': 'Votre pass est actif',
  'It ends on its own.': 'Il se termine tout seul.',
  'Unlock with a 30-day pass': 'Débloquer avec un pass 30 jours',
  'Get another pass': 'Obtenir un autre pass',
  'Not active': 'Non actif',
  'Clear 30-day pass': 'Effacer le pass 30 jours',
  'Pay once. No trial that renews on its own.':
    'Payez une seule fois. Aucun essai qui se renouvelle automatiquement.',
  'Demo price — no real payment': 'Prix de démonstration — aucun paiement réel',
  'Unlimited exports for 30 days': 'Exports illimités pendant 30 jours',
  'No watermark, PDF': 'Sans filigrane, en PDF',
  'ATS-safe mode uses a simple layout. No tool can guarantee a particular employer\'s system will read it.':
    'Le mode compatible ATS utilise une mise en page simple. Aucun outil ne peut garantir qu’un employeur le lira.',
  'Font file could not be loaded. Fell back to Inter.':
    'Impossible de charger le fichier de police. Utilisation de la police Inter par défaut.',
  Free: 'Gratuit',
  'Build and preview. Exports have a watermark.':
    'Créez et prévisualisez. Les exports comportent un filigrane.',
  'Unlock exports': 'Débloquer les exports',
  Pay: 'Payer',
  'Mobile money': 'Argent mobile',
  Card: 'Carte',

  'Visa or Mastercard': 'Visa ou Mastercard',
  'Mobile money number': 'Numéro d’argent mobile',
  'Demo checkout only. No payment will be processed.':
    'Paiement de démonstration uniquement. Aucun paiement ne sera effectué.',
  'Complete demo checkout': 'Terminer le paiement de démonstration',
  Settings: 'Paramètres',
  'Change profile photo': 'Changer la photo de profil',
  'Allow photo library access to choose a profile photo.':
    'Autorisez l’accès aux photos pour choisir une photo de profil.',
  'Could not save your photo. Please try again.':
    'Impossible d’enregistrer votre photo. Réessayez.',
  Language: 'Langue',
  Account: 'Compte',
  'Name, email, password': 'Nom, adresse e-mail, mot de passe',
  'What we store and why': 'Ce que nous conservons et pourquoi',
  'Replay the quick guide': 'Revoir le guide rapide',
  'App tour': 'Visite guidée',
  'Skip tour': 'Passer la visite',
  Next: 'Suivant',
  Done: 'Terminer',
  'Check your CV score and tap any issue to fix it.':
    'Consultez le score de votre CV et touchez un problème pour le corriger.',
  'Create, edit, and export CVs tailored for each country.':
    'Créez, modifiez et exportez des CV adaptés à chaque pays.',
  'Save verified facts the AI is allowed to use.':
    'Enregistrez des faits vérifiés que l’IA est autorisée à utiliser.',
  'Manage your account, language, and replay this tour.':
    'Gérez votre compte, la langue et relancez cette visite.',
  'Change password': 'Changer le mot de passe',
  'Mock screen': 'Écran de démonstration',
  'This is a local demo. Password changes will be available when accounts are connected.':
    'Ceci est une démo locale. Le changement de mot de passe sera disponible lorsque les comptes seront connectés.',
  'Changing your email needs a confirmation link.':
    'La modification de votre adresse e-mail nécessite un lien de confirmation.',
  'Enter a name with at least 2 characters.':
    'Saisissez un nom d’au moins 2 caractères.',
  'Your name has been saved.': 'Votre nom a été enregistré.',
  'Delete my data': 'Supprimer mes données',
  'Delete my account': 'Supprimer mon compte',
  'Could not delete your account. Try again.': 'Impossible de supprimer votre compte. Réessayez.',
  'Type DELETE to confirm': 'Saisissez DELETE pour confirmer',
  'Type SUPPRIMER to confirm': 'Saisissez SUPPRIMER pour confirmer',
  'This permanently deletes the login, profile, CVs, vault facts, saved jobs and photo and cannot be undone.':
    'Cela supprime définitivement la connexion, le profil, les CV, les faits du coffre, les emplois enregistrés et la photo, et ne peut pas être annulé.',
  'Your profile, CVs, vault facts and account details will be removed.':
    'Votre profil, vos CV, les faits du coffre et les détails du compte seront supprimés.',
  'Could not delete account data:': 'Impossible de supprimer les données du compte :',
  'Could not export account data:': 'Impossible d’exporter les données du compte :',
  'Could not prepare your data export. Please try again.':
    'Impossible de préparer l’export de vos données. Réessayez.',
  'Preparing…': 'Préparation…',
  'Plain-language summary. Have it reviewed before launch.':
    'Résumé en langage clair. À faire réviser avant le lancement.',
  'What we store': 'Ce que nous conservons',
  'Your profile, CVs and vault facts, so you can edit them any time.':
    'Votre profil, vos CV et les faits du coffre, pour les modifier à tout moment.',
  'How AI uses your facts': 'Comment l’IA utilise vos faits',
  'All AI features use Google’s Gemini. CV facts and cover letter inputs are sent only when you request an AI draft or match. AI only uses facts you entered and marked as yours.':
    'Toutes les fonctionnalités IA utilisent Gemini de Google. Les faits du CV et les informations des lettres de motivation sont envoyés uniquement lorsque vous demandez un brouillon IA ou une comparaison. L’IA utilise uniquement les faits que vous avez saisis et marqués comme vôtres.',
  'Your control': 'Vos choix',
  'Download or delete all your data from your account at any time.':
    'Téléchargez ou supprimez vos données depuis votre compte à tout moment.',
  Draft: 'Brouillon',
  'Download my data': 'Télécharger mes données',
  'Log out?': 'Se déconnecter ?',
  'You can log back in on this device with your account details.':
    'Vous pourrez vous reconnecter sur cet appareil avec les détails de votre compte.',
  'Email and password': 'Adresse e-mail et mot de passe',
  'Local demo': 'Démo locale',
  'Save my data': 'Enregistrer mes données',
  'Keep your profile on this device': 'Conserver votre profil sur cet appareil',
  Privacy: 'Confidentialité',
  'Your data stays in this local demo': 'Vos données restent dans cette démo locale',
  'Delete all my data': 'Supprimer toutes mes données',
  'Removes your profile, CVs and vault. This cannot be undone.':
    'Supprime votre profil, vos CV et votre coffre. Cette action est irréversible.',
  'Your data has been deleted.': 'Vos données ont été supprimées.',
  'Delete all your data?': 'Supprimer toutes vos données ?',
  'Your profile, CVs, vault facts and interview answers will be removed.':
    'Votre profil, vos CV, les faits du coffre et les réponses d’entretien seront supprimés.',
  'Could not clear your data. Please try again.':
    'Impossible de supprimer vos données. Réessayez.',
  'Could not load your language preference.': 'Impossible de charger votre langue.',
  'Could not save your language preference.': 'Impossible d’enregistrer votre langue.',
  'Go back': 'Retour',
  'Return to the previous screen': 'Revenir à l’écran précédent',
  'Main navigation': 'Navigation principale',
  'CV preview': 'Aperçu du CV',
  'CV preview for': 'Aperçu du CV pour',
  'CV Builder document logo': 'Logo de document CV Builder',
  'CV Builder logo': 'Logo de CV Builder',
  'Start a CV using your saved profile information.':
    'Commencez un CV avec les informations de votre profil.',
  'Select this accent color for the CV preview.':
    'Choisissez cette couleur d’accent pour l’aperçu du CV.',
  'Controls whether your profile is kept on this device.':
    'Détermine si votre profil est conservé sur cet appareil.',
  'Loading your saved language…': 'Chargement de votre langue enregistrée…',
  Home: 'Accueil',
  Vault: 'Coffre',
  Me: 'Profil',
  US: 'États-Unis',
  UK: 'Royaume-Uni',
  German: 'Allemand',
  Letter: 'Letter',
  'One item per line': 'Un élément par ligne',
  'English, French': 'Anglais, français',
  'Review the gaps and decide whether the role is right for you.':
    'Examinez les écarts et décidez si le poste vous convient.',
  'You have evidence for some of the listed keywords. Review the gaps and decide whether the role is right for you.':
    'Vous avez des preuves pour certains mots-clés. Examinez les écarts et décidez si le poste vous convient.',
  'There is no matching evidence yet. Review the role requirements and decide whether to apply.':
    'Aucune preuve correspondante pour le moment. Examinez les exigences du poste et décidez si vous souhaitez postuler.',
  'Add evidence only if you can verify it.': 'Ajoutez des preuves uniquement si vous pouvez les vérifier.',
  'Review the keyword': 'Vérifiez le mot-clé',
  'Keep your supporting evidence ready to discuss in an interview.':
    'Préparez vos preuves pour en parler lors d’un entretien.',
  'Any added line is copied exactly from a verified vault fact. No new claims are generated.':
    'Toute ligne ajoutée est copiée à l’identique d’un fait vérifié du coffre. Aucune nouvelle affirmation n’est générée.',
  'Verify a relevant fact in your vault before adding it to this CV.':
    'Vérifiez un fait pertinent dans votre coffre avant de l’ajouter à ce CV.',
  'This issue has already been fixed or could not be found.':
    'Ce problème a déjà été corrigé ou est introuvable.',
  'Back to CV Doctor': 'Retour au Docteur CV',
  'Needs a fix': 'À corriger',
  Where: 'Emplacement',
  'Experience dates use different formats. For example, 2023-07 and Jul 2023.':
    'Les dates d’expérience utilisent différents formats, par exemple 2023-07 et juil. 2023.',
  'Enter valid dates before saving your correction.':
    'Saisissez des dates valides avant d’enregistrer la correction.',
  'Enter valid dates that remove the date problem, then try again.':
    'Saisissez des dates valides qui corrigent le problème, puis réessayez.',
  'The experience entry could not be found.': 'Cette expérience est introuvable.',
  'Start date (YYYY-MM or Mon YYYY)': 'Date de début (AAAA-MM ou mois AAAA)',
  'End date (leave blank if current)': 'Date de fin (laisser vide si le poste est en cours)',
  'Earlier role end date': 'Date de fin du poste précédent',
  'Later role start date': 'Date de début du poste suivant',
  'No start': 'Aucune date de début',
  'company': 'entreprise',
  'No issues found': 'Aucun problème détecté',
  'Summary added': 'Résumé ajouté',
  'Not started': 'Pas commencé',
  '1 role added': '1 poste ajouté',
  '1 project added': '1 projet ajouté',
  '1 item added': '1 élément ajouté',
  '1 skill added': '1 compétence ajoutée',
  'Strong match': 'Forte correspondance',
  'Partial match': 'Correspondance partielle',
  Gap: 'Écart',
  'Skills:': 'Compétences :',
  'Experience:': 'Expérience :',
  'Verified vault:': 'Coffre vérifié :',
  'No verified vault fact matches this posting yet.':
    'Aucun fait vérifié du coffre ne correspond encore à cette offre.',
  'One-time pass: US$4.99 (demo)': 'Accès unique : 4,99 $ US (démo)',
  'Price confirmation is a local demo.': 'La confirmation du prix est une démo locale.',
  'Role': 'Poste',
  'accent': 'couleur d’accent',
  'English': 'Anglais',
  'French': 'Français',
  'CV': 'CV',
  'Issue details': 'Détails du problème',
  'A4': 'A4',
  'at': 'chez',
  'to': 'à',
  'No CVs yet': 'Aucun CV pour le moment',
  'Your vault is empty': 'Votre coffre est vide',
  'Add a fact you can stand behind.': 'Ajoutez un fait que vous pouvez justifier.',
  'No projects yet': 'Aucun projet pour le moment',
  'No roles yet': 'Aucun poste pour le moment',
  'Add one to show your experience.': 'Ajoutez-en un pour présenter votre expérience.',
  'Duplicate entry': 'Entrée en double',
  'Same company listed more than once': 'La même entreprise apparaît plusieurs fois',
  'Merge into one role': 'Fusionner en un seul poste',
  'GPA mislabeled': 'Moyenne mal renseignée',
  'Classification found in GPA field': 'Une mention a été saisie dans le champ de moyenne',
  'Move the degree classification into its own field so your GPA and classification are not confused.':
    'Déplacez la mention dans son propre champ afin de ne pas la confondre avec la moyenne.',
  'Move to classification': 'Déplacer vers le champ de mention',
  'Mixed date formats': 'Formats de date différents',
  'Dates use more than one format': 'Les dates utilisent plusieurs formats',
  'Use YYYY-MM throughout your experience dates. Recognized month names can be converted automatically.':
    'Utilisez le format AAAA-MM pour toutes vos dates d’expérience. Les noms de mois reconnus peuvent être convertis automatiquement.',
  'Use YYYY-MM everywhere': 'Utiliser le format AAAA-MM partout',
  'Check your dates': 'Vérifiez vos dates',
  'Review the start and end dates. Use YYYY-MM or a month and year, and make sure the end is not before the start.':
    'Vérifiez les dates de début et de fin. Utilisez AAAA-MM ou un mois et une année, et assurez-vous que la fin ne précède pas le début.',
  'Correct dates': 'Corriger les dates',
  'Overlapping dates': 'Dates qui se chevauchent',
  'These experience dates overlap. If the overlap is not intentional, adjust the earlier end date or the later start date.':
    'Ces dates d’expérience se chevauchent. Si ce n’est pas intentionnel, modifiez la date de fin précédente ou la date de début suivante.',
  'Correct overlapping dates': 'Corriger le chevauchement des dates',
  'The company': 'L’entreprise',
  'Add a project with a clear result.': 'Ajoutez un projet avec un résultat précis.',
  'Loading your CV Builder…': 'Chargement de CV Builder…',
  'Something went wrong': 'Une erreur est survenue',
  'An unexpected error occurred. Please try again.':
    'Une erreur inattendue est survenue. Réessayez.',
  'No results yet': 'Aucun résultat pour le moment',
  'No items yet': 'Aucun élément pour le moment',
  'Please try again.': 'Veuillez réessayer.',
  'Enter your name.': 'Saisissez votre nom.',
  'Enter a valid email address.': 'Saisissez une adresse e-mail valide.',
  'Add a short professional summary.': 'Ajoutez un court résumé professionnel.',
  'Enter a job title.': 'Saisissez un intitulé de poste.',
  'Enter a company name.': 'Saisissez le nom de l’entreprise.',
  'Add a result or contribution.': 'Ajoutez un résultat ou une contribution.',
  'Enter your degree or qualification.': 'Saisissez votre diplôme ou qualification.',
  'Enter your school.': 'Saisissez le nom de votre établissement.',
  'Enter a skill.': 'Saisissez une compétence.',
  'Enter a project name.': 'Saisissez le nom du projet.',
  'Add the tools or technology used.': 'Ajoutez les outils ou technologies utilisés.',
  'Enter a valid project URL.': 'Saisissez une URL de projet valide.',
  'Add one result.': 'Ajoutez un résultat.',
  'Step 1 of 2': 'Étape 1 sur 2',
  'Step 2 of 2': 'Étape 2 sur 2',
  'Set up once, reuse everywhere': 'Configurer une fois, réutiliser partout',
  'This fills every new CV for you. You can change it any time.':
    'Cela remplit chaque nouveau CV pour vous. Vous pouvez le modifier à tout moment.',
  'from sign up': 'depuis l’inscription',
  'Role you want': 'Poste souhaité',
  'Import from an existing CV': 'Importer un CV existant',
  'Skip for now': 'Ignorer pour l’instant',
  'Import your CV': 'Importer votre CV',
  'Upload an existing CV or paste your text to populate your profile automatically.':
    'Téléchargez un CV existant ou coller votre texte pour remplir votre profil automatiquement.',
  'CV import is coming soon': 'L’import de CV arrive bientôt',
  'You can skip for now to start building and customizing your CVs instantly.':
    'Vous pouvez ignorer cette étape pour commencer à créer et personnaliser vos CV instantanément.',
  'Skip to Home': 'Aller à l’accueil',
  'Back to profile setup': 'Retour à la configuration du profil',
  'CV name': 'Nom du CV',
  'Rename CV': 'Renommer le CV',
  'Rename': 'Renommer',
  'Enter a CV name.': 'Saisissez un nom de CV.',
  'CV name must be 60 characters or fewer.': 'Le nom du CV ne doit pas dépasser 60 caractères.',
  'Please enter a valid Cameroon phone number (e.g. 6XXXXXXXX).': 'Veuillez saisir un numéro de téléphone valide du Cameroun (ex. 6XXXXXXXX).',
  'Payment request limit reached. Please try again later.': 'Limite de demandes de paiement atteinte. Veuillez réessayer plus tard.',
  'Payment request was refused. Please try again.': 'La demande de paiement a été refusée. Veuillez réessayer.',
  'Please log in to make a payment.': 'Veuillez vous connecter pour effectuer un paiement.',
  'Payment could not be started. Please try again.': 'Impossible d’initier le paiement. Veuillez réessayer.',
  'Still waiting': 'Toujours en attente',
  'Check again': 'Vérifier à nouveau',
  'No verified facts available in vault.': 'Aucun fait vérifié disponible dans le coffre.',
  'Overwrite summary?': 'Remplacer le résumé ?',
  'You already have text in your summary. Do you want to replace it with verified vault facts?': 'Votre résumé contient déjà du texte. Souhaitez-vous le remplacer par les faits vérifiés du coffre ?',
  'Replace': 'Remplacer',
  'Delete fact?': 'Supprimer le fait ?',
  'CVs share the same profile data, so match results do not differ across CVs.': 'Les CV partagent les mêmes données de profil, de sorte que les résultats de correspondance ne diffèrent pas d’un CV à l’autre.',
  'Select CV': 'Sélectionner un CV',
  'Selected CV:': 'CV sélectionné :',
  'No CV selected': 'Aucun CV sélectionné',
  'Update job & re-run match': 'Mettre à jour le poste et relancer',
  'Choose content': 'Choisir le contenu',
  'CV content': 'Contenu du CV',
  'Choose which profile items are included in this CV.': 'Choisissez les éléments du profil inclus dans ce CV.',
  'CV summary override': 'Résumé spécifique au CV',
  'Leave blank to use profile summary': 'Laisser vide pour utiliser le résumé du profil',
  'Included in CV': 'Inclus dans le CV',
  'Using CV:': 'CV utilisé :',
};

export function translateText(text: string, language: Language): string {
  if (language === 'English') {
    return text;
  }

  const exactMatch = frenchMessages[text];
  if (exactMatch) {
    return exactMatch;
  }

  let match = /^(\d+) issues to fix$/.exec(text);
  if (match) {
    return `${match[1]} problème${match[1] === '1' ? '' : 's'} à corriger`;
  }

  match = /^(\d+) issues$/.exec(text);
  if (match) {
    return `${match[1]} problème${match[1] === '1' ? '' : 's'}`;
  }

  match = /^(\d+) things to fix$/.exec(text);
  if (match) {
    return `${match[1]} élément${match[1] === '1' ? '' : 's'} à corriger`;
  }

  match = /^(\d+) (roles?|projects?|items?|skills?) added$/.exec(text);
  if (match) {
    const labels: Record<string, [string, string]> = {
      role: ['poste ajouté', 'postes ajoutés'],
      roles: ['poste ajouté', 'postes ajoutés'],
      project: ['projet ajouté', 'projets ajoutés'],
      projects: ['projet ajouté', 'projets ajoutés'],
      item: ['élément ajouté', 'éléments ajoutés'],
      items: ['élément ajouté', 'éléments ajoutés'],
      skill: ['compétence ajoutée', 'compétences ajoutées'],
      skills: ['compétence ajoutée', 'compétences ajoutées'],
    };
    const count = Number(match[1]);
    const singular = ['role', 'project', 'item', 'skill'].includes(match[2]);
    return `${match[1]} ${labels[match[2]][count === 1 && singular ? 0 : 1]}`;
  }

  match = /^(\d+) of 7 sections$/.exec(text);
  if (match) {
    return `${match[1]} sections sur 7`;
  }

  match = /^(\d+)% complete$/.exec(text);
  if (match) {
    return `${match[1]} % terminé`;
  }

  match = /^(\d+)% profile complete$/.exec(text);
  if (match) {
    return `Profil complété à ${match[1]} %`;
  }

  match = /^(\d+) placeholder(?:s)? left$/.exec(text);
  if (match) {
    return `${match[1]} information${match[1] === '1' ? '' : 's'} manquante${match[1] === '1' ? '' : 's'}`;
  }

  match = /^The company (.+) appears in (\d+) experience entries\. Merge them if they describe the same continuous role\.$/.exec(
    text,
  );
  if (match) {
    return `L’entreprise ${match[1]} apparaît dans ${match[2]} expériences. Regroupez-les si elles décrivent un même poste continu.`;
  }

  match = /^(.+) has an impossible or invalid date range$/.exec(text);
  if (match) {
    return `${match[1]} a une période impossible ou invalide`;
  }

  match = /^(.+) overlaps with (.+)$/.exec(text);
  if (match) {
    return `${match[1]} chevauche ${match[2]}`;
  }

  match = /^Honest fit estimate: (\d+)%$/.exec(text);
  if (match) {
    return `Estimation honnête de compatibilité : ${match[1]} %`;
  }

  match = /^(.+) accent$/.exec(text);
  if (match) {
    return `${translateText(match[1], language)} — couleur d’accent`;
  }

  match = /^Good (morning|afternoon|evening), (.+)$/.exec(text);
  if (match) {
    return `${translateText(`Good ${match[1]}`, language)}, ${match[2]}`;
  }
  match = /^You can resend in (\d+) seconds$/.exec(text);
  if (match) {
    return `Vous pouvez renvoyer dans ${match[1]} secondes`;
  }

  match = /^Your answer (\d+)$/.exec(text);
  if (match) {
    return `Votre réponse ${match[1]}`;
  }

  match = /^Too long: (\d+) words$/.exec(text);
  if (match) {
    return `Trop longue : ${match[1]} mots`;
  }

  match = /^(\d+) words · (Length looks good|Too long)$/.exec(text);
  if (match) {
    return `${match[1]} mots · ${match[2] === 'Too long' ? 'Trop longue' : 'Longueur correcte'}`;
  }

  match = /^(.+) format$/.exec(text);
  if (match) {
    return `Format ${translateText(match[1], language)}`;
  }

  match = /^Edit (.+)$/.exec(text);
  if (match) {
    return `Modifier ${match[1]}`;
  }

  match = /^Move (.+) up$/.exec(text);
  if (match) {
    return `Déplacer ${match[1]} vers le haut`;
  }

  match = /^Move (.+) down$/.exec(text);
  if (match) {
    return `Déplacer ${match[1]} vers le bas`;
  }

  match = /^(\d+)\s*\/\s*100$/.exec(text);
  if (match) {
    return `${match[1]} sur 100`;
  }

  match = /^Step (\d+) of (\d+)$/.exec(text);
  if (match) {
    return `Étape ${match[1]} sur ${match[2]}`;
  }

  return text;
}

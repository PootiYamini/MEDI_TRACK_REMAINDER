import type { LanguageCode, NavSection } from './types';

export interface Translations {
  appName: string;
  nav: Record<NavSection | 'logout', string>;
  header: {
    openMenu: string;
    closeMenu: string;
    toggleTheme: string;
    language: string;
    reminderTimeFor: string;
    reminderInstruction: string;
    dismissReminder: string;
    stopAlarm: string;
    testAlarm: string;
  };
  common: {
    addMedicine: string;
    save: string;
    saving: string;
    cancel: string;
    delete: string;
    edit: string;
    pause: string;
    resume: string;
    paused: string;
    loading: string;
    markTaken: string;
    skip: string;
    markMissed: string;
    taken: string;
    upcoming: string;
    missed: string;
    skipped: string;
    beforeFood: string;
    afterFood: string;
    withFood: string;
    emptyStomach: string;
    beforeSleep: string;
    listen: string;
    stopAudio: string;
    emergencySos: string;
    lightMode: string;
    darkMode: string;
    largeText: string;
    noMedicinesTitle: string;
    noMedicinesDesc: string;
    remove: string;
    close: string;
    agePrefix: string;
    atTime: string;
    actionFailed: string;
  };
  units: Record<'mg' | 'ml' | 'tablet' | 'capsule' | 'drops' | 'IU', string>;
  frequencies: Record<
    'once_daily' | 'twice_daily' | 'three_times_daily' | 'custom_days' | 'custom_frequency',
    string
  >;
  weekdays: string[];
  auth: {
    heroTitle: string;
    heroSubtitle: string;
    feature1Title: string;
    feature1Desc: string;
    feature2Title: string;
    feature2Desc: string;
    feature3Title: string;
    feature3Desc: string;
    signInTitle: string;
    registerTitle: string;
    resetTitle: string;
    signInSubtitle: string;
    registerSubtitle: string;
    resetSubtitle: string;
    signInBtn: string;
    createAccountBtn: string;
    forgotPassword: string;
    backToSignIn: string;
    switchRegister: string;
    switchSignIn: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    accountRoleLabel: string;
    patientRole: string;
    caregiverRole: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    ageLabel: string;
    genderLabel: string;
    genderPreferNot: string;
    genderFemale: string;
    genderMale: string;
    genderOther: string;
    emergencyContactLabel: string;
    emergencyContactPlaceholder: string;
    emergencyPhoneLabel: string;
    passwordCreateLabel: string;
    passwordCreatePlaceholder: string;
    timezoneLabel: string;
    healthInfoLabel: string;
    healthInfoPlaceholder: string;
    registeredEmailLabel: string;
    generateResetCodeBtn: string;
    verificationCodeLabel: string;
    verificationCodeHint: string;
    newPasswordLabel: string;
    updatePasswordBtn: string;
    resetPasswordFor: string;
    welcomeNewAccountMsg: string;
  };
  dashboard: {
    welcome: string;
    nextReminder: string;
    noNextReminder: string;
    dosesTaken: string;
    upcomingDoses: string;
    missedDoses: string;
    adherenceRate: string;
    todaysMedicines: string;
    noDosesToday: string;
    weeklyChart: string;
    recentActivity: string;
    recentActivityEmpty: string;
    scheduledPrefix: string;
    caregiverStatus: string;
    linkedCaregivers: string;
    noCaregivers: string;
    manageCaregivers: string;
    overviewTab: string;
    historyTab: string;
    historyTitle: string;
    historySubtitle: string;
    historyTotalTaken: string;
    historyActiveDays: string;
    historyRangeLabel: string;
    historyFilterAll: string;
    historySearchPlaceholder: string;
    historyTakenAtPrefix: string;
    historyScheduledSlot: string;
    historyEmptyTitle: string;
    historyEmptyDesc: string;
    historyBackToOverview: string;
    historyDosesOnDay: string;
    historyNotePrefix: string;
  };
  scheduler: {
    subtitle: string;
    dailySchedule: string;
    weeklyView: string;
    todayHeading: string;
    noDosesWeek: string;
    dosesCountSuffix: string;
    allSavedTitle: string;
    noSavedYet: string;
    timesPrefix: string;
    startPrefix: string;
    endPrefix: string;
    refPrefix: string;
    colorPrefix: string;
    shapePrefix: string;
    imprintPrefix: string;
    editPrefix: string;
    medicineNameLabel: string;
    medicineNamePlaceholder: string;
    dosageLabel: string;
    dosagePlaceholder: string;
    dosageUnitLabel: string;
    frequencyLabel: string;
    reminderTimesLabel: string;
    addAnotherTime: string;
    daysOfWeekLabel: string;
    startDateLabel: string;
    endDateLabel: string;
    instructionsLabel: string;
    instructionsPlaceholder: string;
    prescriptionRefLabel: string;
    prescriptionRefPlaceholder: string;
    pillColorLabel: string;
    pillColorPlaceholder: string;
    pillShapeLabel: string;
    pillShapePlaceholder: string;
    pillImprintLabel: string;
    pillImprintPlaceholder: string;
    medicinePhotoLabel: string;
    uploadPhoto: string;
    updatedMsg: string;
    addedMsg: string;
    pausedMsg: string;
    resumedMsg: string;
    deletedMsg: string;
    dismissAria: string;
    closeModalAria: string;
    removeTimeAria: string;
    imageTooLarge: string;
    alarmClockLabel: string;
    syncTimezoneBtn: string;
    timezoneSyncedMsg: string;
  };
  scanner: {
    subtitle: string;
    titleLabel: string;
    titleDefault: string;
    titlePlaceholder: string;
    uploadHeading: string;
    choosePhoto: string;
    maxSize: string;
    clearImage: string;
    pasteHeading: string;
    pastePlaceholder: string;
    analyzeBtn: string;
    analyzingBtn: string;
    savedTitle: string;
    emptyTitle: string;
    emptyDesc: string;
    doctorPrefix: string;
    clinicPrefix: string;
    datePrefix: string;
    scannedPrefix: string;
    addedToSchedule: string;
    addToSchedule: string;
    addAllToSchedule: string;
    addedAllSuccess: string;
    scanSuccess: string;
    addedSuccess: string;
    followDoctor: string;
    timesPrefix: string;
    imageTooLarge: string;
    takePhotoBtn: string;
    pdfSelected: string;
    optimizingImage: string;
    reanalyzeBtn: string;
    reanalyzingBtn: string;
    reanalyzeSuccess: string;
    diagnosisLabel: string;
    analysisSummaryLabel: string;
    medicinesExtractedLabel: string;
    noMedicinesFound: string;
    precautionsTitle: string;
    followUpTitle: string;
    durationDaysSuffix: string;
    purposePrefix: string;
    viewDocumentBtn: string;
    hideDocumentBtn: string;
    readabilityLabels: Record<'clear' | 'partially_unclear' | 'unclear', string>;
  };
  analytics: {
    subtitle: string;
    daysSuffix: string;
    adherenceRateTitle: string;
    avgSuffix: string;
    dailyBreakdownTitle: string;
    takenSuffix: string;
    logVitalsTitle: string;
    dateLabel: string;
    systolicLabel: string;
    diastolicLabel: string;
    bloodSugarLabel: string;
    heartRateLabel: string;
    moodLabel: string;
    moodGood: string;
    moodNormal: string;
    moodTired: string;
    moodUnwell: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveReadingBtn: string;
    savedSuccess: string;
    vitalsHistoryTitle: string;
    vitalsEmpty: string;
    bpPrefix: string;
    sugarPrefix: string;
    hrPrefix: string;
    adherenceSeries: string;
    systolicChart: string;
    sugarChart: string;
    hrChart: string;
    loggedFallback: string;
    deleteReadingAria: string;
  };
  pillMatcher: {
    subtitle: string;
    safetyReminder: string;
    uploadLabel: string;
    tapToUpload: string;
    plainSurfaceTip: string;
    removePhoto: string;
    colorLabel: string;
    colorPlaceholder: string;
    shapeLabel: string;
    shapePlaceholder: string;
    imprintLabel: string;
    imprintPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    matchBtn: string;
    matchingBtn: string;
    matchResultTitle: string;
    confidencePrefix: string;
    confidenceLevels: Record<'high' | 'medium' | 'low' | 'none', string>;
    visualAssessment: string;
    reasoning: string;
    activeMedicinesTitle: string;
    activeMedicinesTip: string;
    imageTooLarge: string;
  };
  healthTwin: {
    subtitle: string;
    generateBtn: string;
    generatingBtn: string;
    profileTwinTitle: string;
    activeMedicinesSuffix: string;
    healthNotesPrefix: string;
    noHealthNotes: string;
    consistencyTitle: string;
    consistencyDesc: string;
    latestVitalsTitle: string;
    recordedPrefix: string;
    noVitalsYet: string;
    rhythmTitle: string;
    noDosesScheduled: string;
    bucketMorning: string;
    bucketAfternoon: string;
    bucketEvening: string;
    bucketNight: string;
    insightsTitle: string;
    focusAreasTitle: string;
    practicalTipsTitle: string;
  };
  assistant: {
    subtitle: string;
    clearChat: string;
    emptyTitle: string;
    emptyDesc: string;
    thinking: string;
    inputPlaceholder: string;
    sendBtn: string;
    starterQuestions: string[];
  };
  voice: {
    subtitle: string;
    stopBtn: string;
    waitBtn: string;
    tapToSpeakBtn: string;
    listeningHint: string;
    languagesHint: string;
    tapCommandLabel: string;
    typePlaceholder: string;
    askBtn: string;
    youSaidLabel: string;
    replyLabel: string;
    speakAgainBtn: string;
    updatedAutoMsg: string;
    micUnavailable: string;
    noHearMsg: string;
    examples: string[];
  };
  caregiver: {
    subtitle: string;
    myCaregiversTab: string;
    monitoringTab: string;
    linkFormTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    relationshipLabel: string;
    relationshipPlaceholder: string;
    consentTitle: string;
    consentDesc: string;
    notifyMissedLabel: string;
    notifySosLabel: string;
    saveCaregiverBtn: string;
    linkingBtn: string;
    linkedSuccess: string;
    linkedListTitle: string;
    noLinked: string;
    inviteCodePrefix: string;
    consentActive: string;
    consentPaused: string;
    pauseConsent: string;
    grantConsent: string;
    alertsSentTitle: string;
    noAlertsSent: string;
    acknowledged: string;
    acknowledgeBtn: string;
    joinCodeLabel: string;
    connectPatientBtn: string;
    connectingBtn: string;
    joinSuccess: string;
    noPatientsTitle: string;
    noPatientsDesc: string;
    phonePrefix: string;
    activeAlertsTitle: string;
    defaultRelationship: string;
    removeCaregiverAria: string;
  };
  sos: {
    subtitle: string;
    dispatchedTitle: string;
    dispatchedPrefix: string;
    locationLabel: string;
    locationPlaceholder: string;
    useGpsBtn: string;
    notesLabel: string;
    notesPlaceholder: string;
    activateBtn: string;
    confirmPrompt: string;
    confirmBtn: string;
    quickContactsTitle: string;
    callPrefix: string;
    emergencyContactFallback: string;
    noEmergencyPhone: string;
    dialServicesBtn: string;
    historyTitle: string;
    noHistory: string;
    triggeredPrefix: string;
    markResolvedBtn: string;
    resolvedLabel: string;
    defaultLocation: string;
    defaultNotes: string;
    emergencyRecordCreated: string;
    geoUnsupported: string;
    geoFailed: string;
    callingPrefix: string;
    callNowBtn: string;
    callFallbackNotice: string;
    emergencyPhoneInputLabel: string;
    savePhoneBtn: string;
    phoneSavedMsg: string;
    dashboardNote: string;
  };
  settings: {
    subtitle: string;
    savedSuccess: string;
    pwChangedSuccess: string;
    profileTitle: string;
    fullNameLabel: string;
    emailLabel: string;
    ageLabel: string;
    genderLabel: string;
    emergencyContactLabel: string;
    emergencyPhoneLabel: string;
    languageLabel: string;
    timezoneLabel: string;
    healthInfoLabel: string;
    healthInfoPlaceholder: string;
    displayTitle: string;
    colorThemeLabel: string;
    largeTextDesc: string;
    soundChimeLabel: string;
    soundChimeDesc: string;
    testAlarmBtn: string;
    passwordTitle: string;
    currentPwLabel: string;
    newPwLabel: string;
    updatePwBtn: string;
    updatingPwBtn: string;
    langEn: string;
    langTe: string;
    langHi: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    appName: 'MediTrack Reminder',
    nav: {
      dashboard: 'Dashboard',
      scheduler: 'Medication Scheduler',
      scanner: 'Prescription Scanner',
      analytics: 'Daily Health Analytics',
      'pill-matcher': 'Smart Pill Matcher',
      'health-twin': 'Digital Health Twin',
      assistant: 'AI Healthcare Assistant',
      voice: 'Voice Assistant',
      caregiver: 'Caregiver Portal',
      sos: 'Emergency SOS',
      settings: 'Settings',
      logout: 'Logout',
    },
    header: {
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      toggleTheme: 'Toggle light and dark theme',
      language: 'Language',
      reminderTimeFor: 'Time for your scheduled medicine:',
      reminderInstruction: 'Instruction:',
      dismissReminder: 'Dismiss reminder',
      stopAlarm: 'Silence Alarm',
      testAlarm: 'Test Alarm Sound',
    },
    common: {
      addMedicine: 'Add Medicine',
      save: 'Save Changes',
      saving: 'Saving...',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      pause: 'Pause',
      resume: 'Resume',
      paused: 'Paused',
      loading: 'Loading your records...',
      markTaken: 'Mark Taken',
      skip: 'Skip',
      markMissed: 'Mark Missed',
      taken: 'Taken',
      upcoming: 'Upcoming',
      missed: 'Missed',
      skipped: 'Skipped',
      beforeFood: 'Before food',
      afterFood: 'After food',
      withFood: 'With food',
      emptyStomach: 'Empty stomach',
      beforeSleep: 'Before sleep',
      listen: 'Listen',
      stopAudio: 'Stop',
      emergencySos: 'Emergency SOS',
      lightMode: 'Light',
      darkMode: 'Dark',
      largeText: 'Large Text',
      noMedicinesTitle: 'No medicines scheduled yet',
      noMedicinesDesc:
        'Add your daily medicines or scan a prescription to receive timely reminders and track every dose.',
      remove: 'Remove',
      close: 'Close',
      agePrefix: 'Age',
      atTime: 'at',
      actionFailed: 'Something went wrong. Please try again.',
    },
    units: {
      mg: 'mg',
      ml: 'ml',
      tablet: 'tablet(s)',
      capsule: 'capsule(s)',
      drops: 'drops',
      IU: 'IU',
    },
    frequencies: {
      once_daily: 'Once daily',
      twice_daily: 'Twice daily',
      three_times_daily: 'Three times daily',
      custom_days: 'Specific days of the week',
      custom_frequency: 'Custom reminder times',
    },
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    auth: {
      heroTitle: 'Calm, reliable medication care for every day.',
      heroSubtitle:
        'Clear reminders, one-tap dose logging, prescription scanning, caregiver updates, and instant SOS support.',
      feature1Title: 'Easy Daily Timing',
      feature1Desc: 'Large readable schedules before or after meals with gentle sound alerts.',
      feature2Title: 'Family Caregiver Sync',
      feature2Desc: 'Consent-based sharing keeps loved ones notified on missed doses or SOS.',
      feature3Title: 'Multilingual Care',
      feature3Desc: 'Full support in English, Telugu, and Hindi with clear voice guidance.',
      signInTitle: 'Sign in to MediTrack Reminder',
      registerTitle: 'Create your patient or caregiver account',
      resetTitle: 'Reset your password',
      signInSubtitle: 'Enter your email and password to access your medication schedule.',
      registerSubtitle:
        'Fill in your profile details below so reminders match your timezone and needs.',
      resetSubtitle: 'Verify your account email to choose a new password.',
      signInBtn: 'Sign In',
      createAccountBtn: 'Create Account',
      forgotPassword: 'Forgot password?',
      backToSignIn: 'Back to Sign In',
      switchRegister: 'New here? Create an account',
      switchSignIn: 'Already have an account? Sign In',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      accountRoleLabel: 'Account Role',
      patientRole: 'Patient',
      caregiverRole: 'Caregiver',
      fullNameLabel: 'Full Name *',
      fullNamePlaceholder: 'e.g. Lakshmi Rao',
      ageLabel: 'Age',
      genderLabel: 'Gender (Optional)',
      genderPreferNot: 'Prefer not to say',
      genderFemale: 'Female',
      genderMale: 'Male',
      genderOther: 'Other',
      emergencyContactLabel: 'Emergency Contact Name',
      emergencyContactPlaceholder: 'Family contact name',
      emergencyPhoneLabel: 'Emergency Phone',
      passwordCreateLabel: 'Password (6+ chars) *',
      passwordCreatePlaceholder: 'Create a password',
      timezoneLabel: 'Time Zone',
      healthInfoLabel: 'Optional Health Info (Allergies, Blood Group, Conditions)',
      healthInfoPlaceholder: 'e.g. Type 2 diabetes, penicillin allergy, Dr. Sharma',
      registeredEmailLabel: 'Registered Email Address',
      generateResetCodeBtn: 'Generate Reset Code',
      verificationCodeLabel: '6-Digit Verification Code',
      verificationCodeHint: 'Verification code:',
      newPasswordLabel: 'New Password (6+ characters)',
      updatePasswordBtn: 'Update Password',
      resetPasswordFor: 'Reset Password for',
      welcomeNewAccountMsg:
        'Welcome! No account exists for this email yet—add your name below to create your account.',
    },
    dashboard: {
      welcome: 'Welcome back',
      nextReminder: 'Next Medication Reminder',
      noNextReminder: 'All doses for today are complete or none scheduled yet.',
      dosesTaken: 'Doses Taken Today',
      upcomingDoses: 'Upcoming Doses',
      missedDoses: 'Missed Doses',
      adherenceRate: '7-Day Adherence',
      todaysMedicines: "Today's Scheduled Medicines",
      noDosesToday: 'No doses scheduled for today.',
      weeklyChart: 'Weekly Medication Adherence',
      recentActivity: 'Recent Medication Activity',
      recentActivityEmpty: 'Your dose confirmations and activity timestamps will appear here.',
      scheduledPrefix: 'Scheduled',
      caregiverStatus: 'Caregiver Connection',
      linkedCaregivers: 'active caregiver(s) connected with consent',
      noCaregivers: 'No caregivers linked yet. Add a family member for safety alerts.',
      manageCaregivers: 'Open Caregiver Portal',
      overviewTab: 'Overview',
      historyTab: 'Medication History',
      historyTitle: '30-Day Medication History Timeline',
      historySubtitle:
        'Exact timestamps recorded when each dose was marked as taken over the last 30 days.',
      historyTotalTaken: 'Doses Taken (30 Days)',
      historyActiveDays: 'Days with Logged Doses',
      historyRangeLabel: 'History Window',
      historyFilterAll: 'All Medicines',
      historySearchPlaceholder: 'Filter by medicine name...',
      historyTakenAtPrefix: 'Marked taken at',
      historyScheduledSlot: 'Scheduled slot',
      historyEmptyTitle: 'No taken doses recorded in the last 30 days',
      historyEmptyDesc:
        'When you mark a scheduled medicine as Taken, the exact date and time will appear on this 30-day timeline.',
      historyBackToOverview: 'Back to Overview',
      historyDosesOnDay: 'dose(s) taken',
      historyNotePrefix: 'Note',
    },
    scheduler: {
      subtitle: 'Manage daily and weekly medicines, meal instructions, and dose confirmations.',
      dailySchedule: 'Daily Schedule',
      weeklyView: 'Weekly View',
      todayHeading: 'Today',
      noDosesWeek: 'No scheduled doses for the next 7 days.',
      dosesCountSuffix: 'dose(s)',
      allSavedTitle: 'All Saved Medicines',
      noSavedYet: 'No medicines added yet. Click "Add Medicine" above to begin.',
      timesPrefix: 'Times:',
      startPrefix: 'Start:',
      endPrefix: 'End:',
      refPrefix: 'Ref:',
      colorPrefix: 'Color:',
      shapePrefix: 'Shape:',
      imprintPrefix: 'Imprint:',
      editPrefix: 'Edit',
      medicineNameLabel: 'Medicine Name *',
      medicineNamePlaceholder: 'e.g. Metformin',
      dosageLabel: 'Dosage *',
      dosagePlaceholder: 'e.g. 500',
      dosageUnitLabel: 'Dosage Unit *',
      frequencyLabel: 'Frequency',
      reminderTimesLabel: 'Reminder Times *',
      addAnotherTime: '+ Add another time',
      daysOfWeekLabel: 'Days of the Week',
      startDateLabel: 'Start Date *',
      endDateLabel: 'End Date (Optional)',
      instructionsLabel: 'Meal / Usage Instructions',
      instructionsPlaceholder: 'e.g. After food',
      prescriptionRefLabel: 'Prescription Reference (Optional)',
      prescriptionRefPlaceholder: 'e.g. Dr. Patel RX-204',
      pillColorLabel: 'Pill Color (Optional)',
      pillColorPlaceholder: 'e.g. White',
      pillShapeLabel: 'Pill Shape (Optional)',
      pillShapePlaceholder: 'e.g. Oval',
      pillImprintLabel: 'Imprint (Optional)',
      pillImprintPlaceholder: 'e.g. M500',
      medicinePhotoLabel: 'Medicine Photo (Optional)',
      uploadPhoto: 'Upload Photo',
      updatedMsg: 'Updated medicine schedule.',
      addedMsg: 'Added medicine to your schedule.',
      pausedMsg: 'Medication paused.',
      resumedMsg: 'Medication resumed.',
      deletedMsg: 'Medication removed.',
      dismissAria: 'Dismiss',
      closeModalAria: 'Close modal',
      removeTimeAria: 'Remove time',
      imageTooLarge: 'Medicine image must be smaller than 2 MB.',
      alarmClockLabel: 'Alarm clock:',
      syncTimezoneBtn: 'Use device time',
      timezoneSyncedMsg: 'Alarm clock synced to your device timezone.',
    },
    scanner: {
      subtitle:
        'Upload a clear photo of your prescription or paste prescription notes to extract medicines automatically.',
      titleLabel: 'Prescription Label / Title',
      titleDefault: 'Doctor Prescription',
      titlePlaceholder: 'e.g. Cardiology Follow-up',
      uploadHeading: '1. Upload Prescription Photo or PDF',
      choosePhoto: 'Choose prescription photo or PDF',
      maxSize: 'Photos auto-optimized · PDF up to 10 MB',
      clearImage: 'Clear file',
      pasteHeading: '2. Or Paste / Type Prescription Text',
      pastePlaceholder:
        'Example: Tab. Metformin 500mg twice daily after meals; Tab. Amlodipine 5mg once daily morning...',
      analyzeBtn: 'Scan & Analyze Prescription',
      analyzingBtn: 'Scanning & Analyzing...',
      savedTitle: 'Saved Prescriptions',
      emptyTitle: 'No scanned prescriptions saved yet',
      emptyDesc:
        'Upload a prescription photo/PDF or paste text above to automatically extract medicines and analysis.',
      doctorPrefix: 'Doctor:',
      clinicPrefix: 'Clinic:',
      datePrefix: 'Date:',
      scannedPrefix: 'Scanned',
      addedToSchedule: 'Added to Schedule',
      addToSchedule: 'Add to Medication Schedule',
      addAllToSchedule: 'Add All to Schedule',
      addedAllSuccess: 'All extracted medicines added to your schedule.',
      scanSuccess:
        'Prescription analyzed. Review the clinical breakdown and add medicines to your schedule.',
      addedSuccess: 'Added to your Medication Scheduler.',
      followDoctor: 'Follow doctor advice',
      timesPrefix: 'Times:',
      imageTooLarge: 'File must be smaller than 10 MB.',
      takePhotoBtn: 'Take Photo with Camera',
      pdfSelected: 'PDF Prescription Ready',
      optimizingImage: 'Optimizing photo for clear reading...',
      reanalyzeBtn: 'Re-analyze',
      reanalyzingBtn: 'Re-analyzing...',
      reanalyzeSuccess: 'Prescription re-analyzed with updated breakdown.',
      diagnosisLabel: 'Condition / Purpose',
      analysisSummaryLabel: 'Clinical Summary',
      medicinesExtractedLabel: 'Extracted Medicines',
      noMedicinesFound:
        'No medicines could be clearly extracted. Try uploading a sharper, well-lit photo or typing the prescription lines manually.',
      precautionsTitle: 'Safety Precautions & Care Notes',
      followUpTitle: 'Follow-up & Tests',
      durationDaysSuffix: 'days',
      purposePrefix: 'For:',
      viewDocumentBtn: 'View Prescription',
      hideDocumentBtn: 'Hide Prescription',
      readabilityLabels: {
        clear: 'Clear Scan',
        partially_unclear: 'Partial Read — Verify Dosages',
        unclear: 'Unclear Image — Please Retake',
      },
    },
    analytics: {
      subtitle:
        'Track adherence trends alongside blood pressure, blood sugar, and daily wellness.',
      daysSuffix: 'Days',
      adherenceRateTitle: 'Adherence Rate (%)',
      avgSuffix: '% avg',
      dailyBreakdownTitle: 'Daily Dose Breakdown',
      takenSuffix: 'taken',
      logVitalsTitle: 'Log Daily Vitals',
      dateLabel: 'Date',
      systolicLabel: 'Systolic BP (mmHg)',
      diastolicLabel: 'Diastolic BP (mmHg)',
      bloodSugarLabel: 'Blood Sugar (mg/dL)',
      heartRateLabel: 'Heart Rate (bpm)',
      moodLabel: 'How do you feel today?',
      moodGood: 'Feeling good',
      moodNormal: 'Normal',
      moodTired: 'Tired',
      moodUnwell: 'Dizzy or unwell',
      notesLabel: 'Notes (Optional)',
      notesPlaceholder: 'e.g. Fasting morning reading',
      saveReadingBtn: 'Save Health Reading',
      savedSuccess: 'Health reading saved.',
      vitalsHistoryTitle: 'Vitals History',
      vitalsEmpty: 'No health readings logged yet. Record blood pressure or blood sugar on the left.',
      bpPrefix: 'BP',
      sugarPrefix: 'Sugar',
      hrPrefix: 'HR',
      adherenceSeries: 'Adherence %',
      systolicChart: 'Systolic BP',
      sugarChart: 'Blood Sugar',
      hrChart: 'Heart Rate',
      loggedFallback: 'Logged',
      deleteReadingAria: 'Delete vital reading',
    },
    pillMatcher: {
      subtitle:
        'Compare a loose tablet or capsule against your saved active prescriptions using a photo or visual clues.',
      safetyReminder:
        'Safety reminder: Always verify any loose or unfamiliar pill with your pharmacist or doctor before taking it.',
      uploadLabel: 'Upload Pill Photo (Optional)',
      tapToUpload: 'Tap to take or upload pill photo',
      plainSurfaceTip: 'Place pill on a plain surface in good light',
      removePhoto: 'Remove photo',
      colorLabel: 'Color',
      colorPlaceholder: 'e.g. White, Blue',
      shapeLabel: 'Shape',
      shapePlaceholder: 'e.g. Oval, Round',
      imprintLabel: 'Imprint / Markings',
      imprintPlaceholder: 'e.g. AZ 500',
      notesLabel: 'Additional Notes',
      notesPlaceholder: 'e.g. Found in Monday evening compartment',
      matchBtn: 'Match Pill',
      matchingBtn: 'Comparing with Your Medicines...',
      matchResultTitle: 'Match Result',
      confidencePrefix: 'Confidence:',
      confidenceLevels: {
        high: 'HIGH',
        medium: 'MEDIUM',
        low: 'LOW',
        none: 'NONE',
      },
      visualAssessment: 'Visual Assessment',
      reasoning: 'Reasoning',
      activeMedicinesTitle: 'Your Active Saved Medicines',
      activeMedicinesTip:
        'Tip: Adding pill color, shape, and imprint in the Medication Scheduler makes matching faster and more accurate.',
      imageTooLarge: 'Pill image must be smaller than 4 MB.',
    },
    healthTwin: {
      subtitle:
        'A unified view of your daily biological medication rhythm, vitals, and adherence profile.',
      generateBtn: 'Generate Daily Routine Insight',
      generatingBtn: 'Analyzing Routine...',
      profileTwinTitle: 'Patient Profile Twin',
      activeMedicinesSuffix: 'active medicines',
      healthNotesPrefix: 'Health notes:',
      noHealthNotes: 'None added in Settings yet.',
      consistencyTitle: 'Medication Consistency',
      consistencyDesc: 'Based on completed doses out of scheduled doses due in the last 7 days.',
      latestVitalsTitle: 'Latest Vitals Snapshot',
      recordedPrefix: 'Recorded',
      noVitalsYet: 'Log your BP or sugar in Daily Health Analytics to view them here.',
      rhythmTitle: '24-Hour Medication Rhythm',
      noDosesScheduled: 'No doses scheduled',
      bucketMorning: 'Morning (05:00 – 11:59)',
      bucketAfternoon: 'Afternoon (12:00 – 16:59)',
      bucketEvening: 'Evening (17:00 – 20:59)',
      bucketNight: 'Night (21:00 – 04:59)',
      insightsTitle: 'Personalized Daily Twin Guidance',
      focusAreasTitle: 'Key Care Focus Areas',
      practicalTipsTitle: 'Practical Daily Tips',
    },
    assistant: {
      subtitle: 'Ask simple questions about your medicines, meal timing, and daily routine.',
      clearChat: 'Clear Chat',
      emptyTitle: 'How can I help you today?',
      emptyDesc: 'Select a question above or type your question below in English, Telugu, or Hindi.',
      thinking: 'Thinking...',
      inputPlaceholder: 'Ask a question about your medicines...',
      sendBtn: 'Send',
      starterQuestions: [
        'What medicines do I have scheduled today?',
        'Which of my medicines should be taken with or after food?',
        'What should I do if I accidentally miss a dose?',
        'Explain my medications in simple everyday words.',
      ],
    },
    voice: {
      subtitle:
        'Tap the large microphone button and speak naturally to check your doses or mark a medicine as taken.',
      stopBtn: 'Stop',
      waitBtn: 'Wait...',
      tapToSpeakBtn: 'Tap to Speak',
      listeningHint: 'Listening... Tap Stop when you finish speaking.',
      languagesHint: 'Supports English, Telugu, and Hindi voice instructions.',
      tapCommandLabel: 'Or tap a spoken command:',
      typePlaceholder: 'Or type a voice command here...',
      askBtn: 'Ask',
      youSaidLabel: 'You said',
      replyLabel: 'Assistant Reply',
      speakAgainBtn: 'Speak Again',
      updatedAutoMsg: 'Your medication schedule was updated automatically.',
      micUnavailable:
        'Microphone permission is unavailable. You can type or tap a voice phrase below.',
      noHearMsg: 'Could not hear clearly. Please try speaking again.',
      examples: [
        'What is my next medicine today?',
        'I just took my morning medicine',
        'Read my full schedule for today',
      ],
    },
    caregiver: {
      subtitle:
        'Manage consent-based family caregiver sharing, missed-dose alerts, and SOS notifications.',
      myCaregiversTab: 'My Caregivers',
      monitoringTab: 'Patients I Monitor',
      linkFormTitle: 'Link a Family Caregiver',
      nameLabel: 'Caregiver Full Name *',
      namePlaceholder: 'e.g. Ananya Rao',
      emailLabel: 'Caregiver Email *',
      emailPlaceholder: 'caregiver@example.com',
      relationshipLabel: 'Relationship',
      relationshipPlaceholder: 'e.g. Daughter, Spouse, Nurse',
      consentTitle: 'Grant Patient Consent',
      consentDesc:
        "to share today's medication adherence and schedule with this caregiver.",
      notifyMissedLabel: 'Notify on missed medication doses',
      notifySosLabel: 'Notify immediately on Emergency SOS',
      saveCaregiverBtn: 'Save Caregiver & Generate Code',
      linkingBtn: 'Linking...',
      linkedSuccess: 'Caregiver linked with your selected consent permissions.',
      linkedListTitle: 'Linked Caregivers',
      noLinked: 'No caregivers linked yet. Add a trusted family member on the left.',
      inviteCodePrefix: 'Invite Code:',
      consentActive: 'Patient Consent Active',
      consentPaused: 'Consent Paused',
      pauseConsent: 'Pause Consent',
      grantConsent: 'Grant Consent',
      alertsSentTitle: 'Caregiver Notifications Sent',
      noAlertsSent: 'No missed-dose or SOS alerts triggered yet.',
      acknowledged: 'Acknowledged',
      acknowledgeBtn: 'Acknowledge',
      joinCodeLabel: 'Enter Patient Invite Code (e.g. MT-A1B2-C3D4)',
      connectPatientBtn: 'Connect to Patient',
      connectingBtn: 'Joining...',
      joinSuccess: 'Linked to patient successfully.',
      noPatientsTitle: 'No consented patients linked to your account yet',
      noPatientsDesc:
        'Ask your family member to add your email in their Caregiver Portal or share their invite code above.',
      phonePrefix: 'Phone:',
      activeAlertsTitle: 'Active Alerts',
      defaultRelationship: 'Daughter / Son',
      removeCaregiverAria: 'Remove caregiver',
    },
    sos: {
      subtitle:
        'Send an immediate emergency alert to your linked caregivers and access one-tap emergency phone numbers.',
      dispatchedTitle: 'Emergency SOS Dispatched',
      dispatchedPrefix: 'Alert logged and sent to:',
      locationLabel: 'Current Location',
      locationPlaceholder: 'Home address or room',
      useGpsBtn: 'Use GPS',
      notesLabel: 'Emergency Note',
      notesPlaceholder: 'Describe what help is needed',
      activateBtn: 'ACTIVATE EMERGENCY SOS',
      confirmPrompt: 'Confirm sending an Emergency SOS alert to your caregivers?',
      confirmBtn: 'Yes, Send SOS Now',
      quickContactsTitle: 'Quick Emergency Contacts',
      callPrefix: 'Call',
      emergencyContactFallback: 'Emergency Contact',
      noEmergencyPhone: 'No emergency phone number saved yet. Add one in Settings.',
      dialServicesBtn: 'Dial Local Emergency Services (112 / 911)',
      historyTitle: 'SOS Alert History',
      noHistory: 'No Emergency SOS alerts triggered.',
      triggeredPrefix: 'Triggered',
      markResolvedBtn: 'Mark Resolved',
      resolvedLabel: 'Resolved',
      defaultLocation: 'Home',
      defaultNotes: 'Need immediate assistance',
      emergencyRecordCreated: 'Emergency record created',
      geoUnsupported: 'Location detection is not supported in this browser.',
      geoFailed: 'Could not read GPS location. Please type your address or room.',
      callingPrefix: 'Dialing emergency number:',
      callNowBtn: 'Call Now',
      callFallbackNotice:
        'If your device did not open the phone dialer automatically, tap Call Now below.',
      emergencyPhoneInputLabel: 'Emergency Number to Call on SOS',
      savePhoneBtn: 'Save Number',
      phoneSavedMsg: 'Emergency phone number saved.',
      dashboardNote: 'Emergency SOS triggered from Dashboard',
    },
    settings: {
      subtitle:
        'Manage your patient profile, emergency contact, language, theme, and reminder accessibility.',
      savedSuccess: 'Profile and preferences saved.',
      pwChangedSuccess: 'Password changed successfully.',
      profileTitle: 'Patient Profile Information',
      fullNameLabel: 'Full Name *',
      emailLabel: 'Email Address',
      ageLabel: 'Age',
      genderLabel: 'Gender (Optional)',
      emergencyContactLabel: 'Emergency Contact Name',
      emergencyPhoneLabel: 'Emergency Phone',
      languageLabel: 'Preferred Language',
      timezoneLabel: 'Time Zone',
      healthInfoLabel: 'Health Conditions, Allergies & Doctor Notes (Optional)',
      healthInfoPlaceholder: 'Allergies, blood group, chronic conditions, primary physician...',
      displayTitle: 'Display & Elderly Accessibility',
      colorThemeLabel: 'Color Theme',
      largeTextDesc: 'Increases reading size across all screens',
      soundChimeLabel: 'Reminder Alarm Sound',
      soundChimeDesc: 'Play repeating alarm sound when dose is due',
      testAlarmBtn: 'Test Alarm Sound',
      passwordTitle: 'Account Password',
      currentPwLabel: 'Current Password',
      newPwLabel: 'New Password (6+ chars)',
      updatePwBtn: 'Update Password',
      updatingPwBtn: 'Updating...',
      langEn: 'English',
      langTe: 'Telugu (తెలుగు)',
      langHi: 'Hindi (हिन्दी)',
    },
  },

  te: {
    appName: 'మెడిట్రాక్ రిమైండర్',
    nav: {
      dashboard: 'డాష్‌బోర్డ్',
      scheduler: 'మందుల షెడ్యూలర్',
      scanner: 'ప్రిస్క్రిప్షన్ స్కానర్',
      analytics: 'రోజువారీ ఆరోగ్య విశ్లేషణ',
      'pill-matcher': 'స్మార్ట్ పిల్ మ్యాచర్',
      'health-twin': 'డిజిటల్ హెల్త్ ట్విన్',
      assistant: 'AI ఆరోగ్య సహాయకుడు',
      voice: 'వాయిస్ అసిస్టెంట్',
      caregiver: 'సంరక్షకుల పోర్టల్',
      sos: 'అత్యవసర SOS',
      settings: 'సెట్టింగ్స్',
      logout: 'లాగ్ అవుట్',
    },
    header: {
      openMenu: 'మెనూ తెరవండి',
      closeMenu: 'మెనూ మూయండి',
      toggleTheme: 'లైట్ మరియు డార్క్ థీమ్ మార్చండి',
      language: 'భాష',
      reminderTimeFor: 'మీ షెడ్యూల్ మందు వేసుకునే సమయం అయింది:',
      reminderInstruction: 'సూచన:',
      dismissReminder: 'రిమైండర్ తీసివేయి',
      stopAlarm: 'అలారం ఆపు',
      testAlarm: 'అలారం పరీక్షించు',
    },
    common: {
      addMedicine: 'మందు జోడించు',
      save: 'మార్పులు సేవ్ చేయి',
      saving: 'సేవ్ అవుతోంది...',
      cancel: 'రద్దు చేయి',
      delete: 'తొలగించు',
      edit: 'సవరించు',
      pause: 'ఆపు',
      resume: 'కొనసాగించు',
      paused: 'నిలిపివేయబడింది',
      loading: 'మీ వివరాలు లోడ్ అవుతున్నాయి...',
      markTaken: 'వేసుకున్నాను',
      skip: 'వదిలివేయి',
      markMissed: 'మిస్ అయింది',
      taken: 'వేసుకున్నారు',
      upcoming: 'రాబోయేది',
      missed: 'మిస్ అయింది',
      skipped: 'వదిలివేశారు',
      beforeFood: 'భోజనానికి ముందు',
      afterFood: 'భోజనం తర్వాత',
      withFood: 'భోజనంతో పాటు',
      emptyStomach: 'ఖాళీ కడుపుతో',
      beforeSleep: 'నిద్రపోయే ముందు',
      listen: 'వినండి',
      stopAudio: 'ఆపు',
      emergencySos: 'అత్యవసర SOS',
      lightMode: 'లైట్',
      darkMode: 'డార్క్',
      largeText: 'పెద్ద అక్షరాలు',
      noMedicinesTitle: 'ఇంకా మందులు జోడించలేదు',
      noMedicinesDesc:
        'సమయానికి రిమైండర్లు పొందడానికి మీ రోజువారీ మందులను జోడించండి లేదా ప్రిస్క్రిప్షన్ స్కాన్ చేయండి.',
      remove: 'తొలగించు',
      close: 'మూసివేయి',
      agePrefix: 'వయస్సు',
      atTime: 'సమయం',
      actionFailed: 'ఏదో పొరపాటు జరిగింది. దయచేసి మళ్ళీ ప్రయత్నించండి.',
    },
    units: {
      mg: 'mg',
      ml: 'ml',
      tablet: 'మాత్ర(లు)',
      capsule: 'క్యాప్సూల్(లు)',
      drops: 'చుక్కలు',
      IU: 'IU',
    },
    frequencies: {
      once_daily: 'రోజుకు ఒకసారి',
      twice_daily: 'రోజుకు రెండుసార్లు',
      three_times_daily: 'రోజుకు మూడుసార్లు',
      custom_days: 'వారంలోని నిర్దిష్ట రోజులు',
      custom_frequency: 'కస్టమ్ సమయాలు',
    },
    weekdays: ['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని'],
    auth: {
      heroTitle: 'ప్రతిరోజూ ప్రశాంతమైన, నమ్మకమైన మందుల సంరక్షణ.',
      heroSubtitle:
        'స్పష్టమైన రిమైండర్లు, ఒక్క ట్యాప్‌తో డోస్ నమోదు, ప్రిస్క్రిప్షన్ స్కానింగ్, సంరక్షకుల సమాచారం మరియు తక్షణ SOS సహాయం.',
      feature1Title: 'సులభమైన రోజువారీ సమయాలు',
      feature1Desc: 'భోజనానికి ముందు లేదా తర్వాత పెద్ద అక్షరాలతో రిమైండర్లు మరియు శబ్ద సూచనలు.',
      feature2Title: 'కుటుంబ సంరక్షకుల అనుసంధానం',
      feature2Desc: 'మీ అనుమతితో మందులు మిస్ అయినప్పుడు లేదా SOS సమయంలో కుటుంబ సభ్యులకు సమాచారం.',
      feature3Title: 'బహుభాషా సంరక్షణ',
      feature3Desc: 'ఇంగ్లీష్, తెలుగు మరియు హిందీలో పూర్తి మద్దతు మరియు వాయిస్ సహాయం.',
      signInTitle: 'మెడిట్రాక్ రిమైండర్‌లో సైన్ ఇన్ చేయండి',
      registerTitle: 'కొత్త రోగి లేదా సంరక్షకుడి ఖాతా సృష్టించండి',
      resetTitle: 'పాస్‌వర్డ్ రీసెట్ చేయండి',
      signInSubtitle: 'మీ మందుల షెడ్యూల్ చూడటానికి ఇమెయిల్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.',
      registerSubtitle:
        'మీ టైమ్‌జోన్ మరియు అవసరాలకు అనుగుణంగా రిమైండర్లు రావడానికి మీ వివరాలు ఇవ్వండి.',
      resetSubtitle: 'కొత్త పాస్‌వర్డ్ పెట్టడానికి మీ ఖాతా ఇమెయిల్‌ను నిర్ధారించండి.',
      signInBtn: 'సైన్ ఇన్',
      createAccountBtn: 'ఖాతా సృష్టించు',
      forgotPassword: 'పాస్‌వర్డ్ మర్చిపోయారా?',
      backToSignIn: 'సైన్ ఇన్‌కి తిరిగి వెళ్ళు',
      switchRegister: 'కొత్త వినియోగదారులా? ఖాతా సృష్టించండి',
      switchSignIn: 'ఇప్పటికే ఖాతా ఉందా? సైన్ ఇన్ చేయండి',
      emailLabel: 'ఇమెయిల్ చిరునామా',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'పాస్‌వర్డ్',
      passwordPlaceholder: 'మీ పాస్‌వర్డ్ నమోదు చేయండి',
      showPassword: 'పాస్‌వర్డ్ చూపించు',
      hidePassword: 'పాస్‌వర్డ్ దాచు',
      accountRoleLabel: 'ఖాతా రకం',
      patientRole: 'రోగి',
      caregiverRole: 'సంరక్షకుడు',
      fullNameLabel: 'పూర్తి పేరు *',
      fullNamePlaceholder: 'ఉదా. లక్ష్మీ రావు',
      ageLabel: 'వయస్సు',
      genderLabel: 'లింగం (ఐచ్ఛికం)',
      genderPreferNot: 'చెప్పదలుచుకోలేదు',
      genderFemale: 'స్త్రీ',
      genderMale: 'పురుషుడు',
      genderOther: 'ఇతరం',
      emergencyContactLabel: 'అత్యవసర సంప్రదింపు పేరు',
      emergencyContactPlaceholder: 'కుటుంబ సభ్యుని పేరు',
      emergencyPhoneLabel: 'అత్యవసర ఫోన్ నంబర్',
      passwordCreateLabel: 'పాస్‌వర్డ్ (కనీసం 6 అక్షరాలు) *',
      passwordCreatePlaceholder: 'కొత్త పాస్‌వర్డ్ సృష్టించండి',
      timezoneLabel: 'సమయ మండలం (టైమ్ జోన్)',
      healthInfoLabel: 'ఆరోగ్య సమాచారం (అలర్జీలు, రక్త వర్గం, సమస్యలు - ఐచ్ఛికం)',
      healthInfoPlaceholder: 'ఉదా. షుగర్, అలర్జీలు, డాక్టర్ పేరు',
      registeredEmailLabel: 'నమోదు చేసిన ఇమెయిల్ చిరునామా',
      generateResetCodeBtn: 'రీసెట్ కోడ్ పొందండి',
      verificationCodeLabel: '6-అంకెల నిర్ధారణ కోడ్',
      verificationCodeHint: 'నిర్ధారణ కోడ్:',
      newPasswordLabel: 'కొత్త పాస్‌వర్డ్ (కనీసం 6 అక్షరాలు)',
      updatePasswordBtn: 'పాస్‌వర్డ్ మార్చండి',
      resetPasswordFor: 'పాస్‌వర్డ్ రీసెట్ చేయండి:',
      welcomeNewAccountMsg:
        'స్వాగతం! ఈ ఇమెయిల్‌తో ఇంకా ఖాతా లేదు — ఖాతా సృష్టించడానికి క్రింద మీ పేరు ఇవ్వండి.',
    },
    dashboard: {
      welcome: 'స్వాగతం',
      nextReminder: 'తదుపరి మందు రిమైండర్',
      noNextReminder: 'ఈ రోజు మందులన్నీ పూర్తయ్యాయి లేదా షెడ్యూల్ లేవు.',
      dosesTaken: 'ఈ రోజు వేసుకున్నవి',
      upcomingDoses: 'రాబోయే డోసులు',
      missedDoses: 'మిస్ అయిన డోసులు',
      adherenceRate: '7-రోజుల క్రమం',
      todaysMedicines: 'ఈ రోజు షెడ్యూల్ చేసిన మందులు',
      noDosesToday: 'ఈ రోజు మందులు ఏవీ షెడ్యూల్ చేయలేదు.',
      weeklyChart: 'వారపు మందుల వినియోగం',
      recentActivity: 'ఇటీవలి మందుల వివరాలు',
      recentActivityEmpty: 'మీరు మందు వేసుకున్న సమయాలు ఇక్కడ కనిపిస్తాయి.',
      scheduledPrefix: 'షెడ్యూల్',
      caregiverStatus: 'సంరక్షకుల అనుసంధానం',
      linkedCaregivers: 'సమ్మతితో కనెక్ట్ అయిన సంరక్షకులు',
      noCaregivers: 'ఇంకా సంరక్షకులు లేరు. కుటుంబ సభ్యుడిని జోడించండి.',
      manageCaregivers: 'సంరక్షకుల పోర్టల్ తెరువు',
      overviewTab: 'సారాంశం',
      historyTab: 'మందుల చరిత్ర',
      historyTitle: '30-రోజుల మందుల చరిత్ర టైమ్‌లైన్',
      historySubtitle:
        'గత 30 రోజుల్లో ప్రతి డోసు తీసుకున్నట్లు గుర్తించిన ఖచ్చితమైన సమయాలు.',
      historyTotalTaken: 'తీసుకున్న డోసులు (30 రోజులు)',
      historyActiveDays: 'నమోదైన రోజులు',
      historyRangeLabel: 'కాలపరిమితి',
      historyFilterAll: 'అన్ని మందులు',
      historySearchPlaceholder: 'మందు పేరుతో వెతకండి...',
      historyTakenAtPrefix: 'తీసుకున్న సమయం',
      historyScheduledSlot: 'షెడ్యూల్ సమయం',
      historyEmptyTitle: 'గత 30 రోజుల్లో తీసుకున్న డోసులు ఏవీ లేవు',
      historyEmptyDesc:
        'మీరు షెడ్యూల్ చేసిన మందును తీసుకున్నట్లు గుర్తించినప్పుడు, ఖచ్చితమైన తేదీ మరియు సమయం ఈ 30-రోజుల టైమ్‌లైన్‌లో కనిపిస్తాయి.',
      historyBackToOverview: 'సారాంశానికి వెళ్ళండి',
      historyDosesOnDay: 'డోసు(లు) తీసుకున్నారు',
      historyNotePrefix: 'గమనిక',
    },
    scheduler: {
      subtitle: 'రోజువారీ మరియు వారపు మందులు, భోజన సూచనలు మరియు డోస్ స్థితిని నిర్వహించండి.',
      dailySchedule: 'రోజువారీ షెడ్యూల్',
      weeklyView: 'వారపు వీక్షణ',
      todayHeading: 'ఈ రోజు',
      noDosesWeek: 'తదుపరి 7 రోజులలో షెడ్యూల్ చేసిన మందులు లేవు.',
      dosesCountSuffix: 'డోసు(లు)',
      allSavedTitle: 'సేవ్ చేసిన మందులన్నీ',
      noSavedYet: 'ఇంకా మందులు జోడించలేదు. ప్రారంభించడానికి "మందు జోడించు" నొక్కండి.',
      timesPrefix: 'సమయాలు:',
      startPrefix: 'ప్రారంభం:',
      endPrefix: 'ముగింపు:',
      refPrefix: 'సూచన:',
      colorPrefix: 'రంగు:',
      shapePrefix: 'ఆకారం:',
      imprintPrefix: 'గుర్తు:',
      editPrefix: 'సవరించు',
      medicineNameLabel: 'మందు పేరు *',
      medicineNamePlaceholder: 'ఉదా. మెట్‌ఫార్మిన్',
      dosageLabel: 'మోతాదు *',
      dosagePlaceholder: 'ఉదా. 500',
      dosageUnitLabel: 'మోతాదు యూనిట్ *',
      frequencyLabel: 'ఎన్నిసార్లు',
      reminderTimesLabel: 'రిమైండర్ సమయాలు *',
      addAnotherTime: '+ మరో సమయం జోడించు',
      daysOfWeekLabel: 'వారంలోని రోజులు',
      startDateLabel: 'ప్రారంభ తేదీ *',
      endDateLabel: 'ముగింపు తేదీ (ఐచ్ఛికం)',
      instructionsLabel: 'భోజనం / వాడకం సూచనలు',
      instructionsPlaceholder: 'ఉదా. భోజనం తర్వాత',
      prescriptionRefLabel: 'ప్రిస్క్రిప్షన్ రిఫరెన్స్ (ఐచ్ఛికం)',
      prescriptionRefPlaceholder: 'ఉదా. డాక్టర్ పటేల్ RX-204',
      pillColorLabel: 'మాత్ర రంగు (ఐచ్ఛికం)',
      pillColorPlaceholder: 'ఉదా. తెలుపు',
      pillShapeLabel: 'మాత్ర ఆకారం (ఐచ్ఛికం)',
      pillShapePlaceholder: 'ఉదా. అండాకారం',
      pillImprintLabel: 'మాత్రపై అక్షరాలు (ఐచ్ఛికం)',
      pillImprintPlaceholder: 'ఉదా. M500',
      medicinePhotoLabel: 'మందు ఫోటో (ఐచ్ఛికం)',
      uploadPhoto: 'ఫోటో అప్‌లోడ్ చేయి',
      updatedMsg: 'మందు షెడ్యూల్ అప్‌డేట్ చేయబడింది.',
      addedMsg: 'మందు మీ షెడ్యూల్‌లో జోడించబడింది.',
      pausedMsg: 'మందు నిలిపివేయబడింది.',
      resumedMsg: 'మందు మళ్ళీ ప్రారంభించబడింది.',
      deletedMsg: 'మందు తొలగించబడింది.',
      dismissAria: 'తీసివేయి',
      closeModalAria: 'విండో మూసివేయి',
      removeTimeAria: 'సమయం తొలగించు',
      imageTooLarge: 'మందు ఫోటో 2 MB కంటే తక్కువగా ఉండాలి.',
      alarmClockLabel: 'అలారం గడియారం:',
      syncTimezoneBtn: 'పరికర సమయం వాడు',
      timezoneSyncedMsg: 'అలారం గడియారం మీ పరికర సమయానికి సమకాలీకరించబడింది.',
    },
    scanner: {
      subtitle:
        'మందులను స్వయంచాలకంగా గుర్తించడానికి మీ ప్రిస్క్రిప్షన్ ఫోటో అప్‌లోడ్ చేయండి లేదా టెక్స్ట్ పేస్ట్ చేయండి.',
      titleLabel: 'ప్రిస్క్రిప్షన్ పేరు / శీర్షిక',
      titleDefault: 'డాక్టర్ ప్రిస్క్రిప్షన్',
      titlePlaceholder: 'ఉదా. గుండె వైద్యుల పరీక్ష',
      uploadHeading: '1. ప్రిస్క్రిప్షన్ ఫోటో లేదా PDF అప్‌లోడ్ చేయండి',
      choosePhoto: 'ప్రిస్క్రిప్షన్ ఫోటో లేదా PDF ఎంచుకోండి',
      maxSize: 'ఫోటోలు స్వయంచాలకంగా సరిచేయబడతాయి · PDF 10 MB వరకు',
      clearImage: 'ఫైల్ తొలగించు',
      pasteHeading: '2. లేదా ప్రిస్క్రిప్షన్ టెక్స్ట్ ఇక్కడ రాయండి',
      pastePlaceholder:
        'ఉదాహరణ: Tab. Metformin 500mg భోజనం తర్వాత రోజుకు రెండుసార్లు...',
      analyzeBtn: 'ప్రిస్క్రిప్షన్ స్కాన్ & విశ్లేషించు',
      analyzingBtn: 'స్కాన్ చేసి విశ్లేషిస్తోంది...',
      savedTitle: 'సేవ్ చేసిన ప్రిస్క్రిప్షన్లు',
      emptyTitle: 'ఇంకా ప్రిస్క్రిప్షన్లు స్కాన్ చేయలేదు',
      emptyDesc:
        'మీ షెడ్యూల్ మరియు విశ్లేషణను పొందడానికి పైన ప్రిస్క్రిప్షన్ ఫోటో/PDF లేదా టెక్స్ట్ ఇవ్వండి.',
      doctorPrefix: 'డాక్టర్:',
      clinicPrefix: 'క్లినిక్:',
      datePrefix: 'తేదీ:',
      scannedPrefix: 'స్కాన్ చేసిన తేదీ',
      addedToSchedule: 'షెడ్యూల్‌లో జోడించబడింది',
      addToSchedule: 'మందుల షెడ్యూల్‌లో జోడించు',
      addAllToSchedule: 'అన్నీ షెడ్యూల్‌లో జోడించు',
      addedAllSuccess: 'గుర్తించిన అన్ని మందులు మీ షెడ్యూల్‌లో జోడించబడ్డాయి.',
      scanSuccess: 'ప్రిస్క్రిప్షన్ విశ్లేషించబడింది. క్రింద ఉన్న వివరాలు మరియు మందులను పరిశీలించండి.',
      addedSuccess: 'మీ మందుల షెడ్యూలర్‌లో జోడించబడింది.',
      followDoctor: 'డాక్టర్ సలహా పాటించండి',
      timesPrefix: 'సమయాలు:',
      imageTooLarge: 'ఫైల్ 10 MB కంటే తక్కువగా ఉండాలి.',
      takePhotoBtn: 'కెమెరాతో ఫోటో తీయండి',
      pdfSelected: 'PDF ప్రిస్క్రిప్షన్ సిద్ధంగా ఉంది',
      optimizingImage: 'స్పష్టమైన రీడింగ్ కోసం ఫోటోను సిద్ధం చేస్తోంది...',
      reanalyzeBtn: 'మళ్ళీ విశ్లేషించు',
      reanalyzingBtn: 'మళ్ళీ విశ్లేషిస్తోంది...',
      reanalyzeSuccess: 'ప్రిస్క్రిప్షన్ తాజా వివరాలతో మళ్ళీ విశ్లేషించబడింది.',
      diagnosisLabel: 'వ్యాధి / ఉద్దేశ్యం',
      analysisSummaryLabel: 'వైద్య సారాంశం',
      medicinesExtractedLabel: 'గుర్తించిన మందులు',
      noMedicinesFound:
        'మందులను స్పష్టంగా గుర్తించలేకపోయాము. దయచేసి మంచి వెలుతురులో తీసిన స్పష్టమైన ఫోటో అప్‌లోడ్ చేయండి లేదా టెక్స్ట్‌ను టైప్ చేయండి.',
      precautionsTitle: 'భద్రతా జాగ్రత్తలు & సూచనలు',
      followUpTitle: 'తదుపరి పరీక్షలు & ఫాలో-అప్',
      durationDaysSuffix: 'రోజులు',
      purposePrefix: 'దేనికి:',
      viewDocumentBtn: 'ప్రిస్క్రిప్షన్ చూడండి',
      hideDocumentBtn: 'ప్రిస్క్రిప్షన్ దాచు',
      readabilityLabels: {
        clear: 'స్పష్టమైన స్కాన్',
        partially_unclear: 'పాక్షికంగా చదివింది — డోస్ సరిచూడండి',
        unclear: 'ఫోటో స్పష్టంగా లేదు — మళ్ళీ తీయండి',
      },
    },
    analytics: {
      subtitle: 'రక్తపోటు, షుగర్ మరియు రోజువారీ ఆరోగ్యంతో పాటు మందుల క్రమాన్ని ట్రాక్ చేయండి.',
      daysSuffix: 'రోజులు',
      adherenceRateTitle: 'మందుల క్రమం (%)',
      avgSuffix: '% సగటు',
      dailyBreakdownTitle: 'రోజువారీ డోస్ వివరాలు',
      takenSuffix: 'వేసుకున్నవి',
      logVitalsTitle: 'రోజువారీ ఆరోగ్య రీడింగ్స్ నమోదు',
      dateLabel: 'తేదీ',
      systolicLabel: 'సిస్టోలిక్ BP (mmHg)',
      diastolicLabel: 'డయాస్టోలిక్ BP (mmHg)',
      bloodSugarLabel: 'బ్లడ్ షుగర్ (mg/dL)',
      heartRateLabel: 'హార్ట్ రేట్ (bpm)',
      moodLabel: 'ఈ రోజు మీకు ఎలా అనిపిస్తోంది?',
      moodGood: 'చాలా బాగుంది',
      moodNormal: 'సాధారణంగా ఉంది',
      moodTired: 'అలసటగా ఉంది',
      moodUnwell: 'తలతిరగడం లేదా నలతగా ఉంది',
      notesLabel: 'గమనికలు (ఐచ్ఛికం)',
      notesPlaceholder: 'ఉదా. ఉదయం ఖాళీ కడుపుతో పరీక్ష',
      saveReadingBtn: 'ఆరోగ్య రీడింగ్ సేవ్ చేయి',
      savedSuccess: 'ఆరోగ్య రీడింగ్ సేవ్ చేయబడింది.',
      vitalsHistoryTitle: 'ఆరోగ్య రీడింగ్స్ చరిత్ర',
      vitalsEmpty: 'ఇంకా ఆరోగ్య రీడింగ్స్ నమోదు చేయలేదు. ఎడమవైపు BP లేదా షుగర్ నమోదు చేయండి.',
      bpPrefix: 'BP',
      sugarPrefix: 'షుగర్',
      hrPrefix: 'హార్ట్ రేట్',
      adherenceSeries: 'క్రమం %',
      systolicChart: 'సిస్టోలిక్ BP',
      sugarChart: 'బ్లడ్ షుగర్',
      hrChart: 'హార్ట్ రేట్',
      loggedFallback: 'నమోదు చేయబడింది',
      deleteReadingAria: 'రీడింగ్ తొలగించు',
    },
    pillMatcher: {
      subtitle:
        'ఫోటో లేదా ఆనవాళ్ళ ద్వారా ఒక మాత్రను మీ సేవ్ చేసిన యాక్టివ్ మందులతో సరిపోల్చి చూడండి.',
      safetyReminder:
        'భద్రతా సూచన: ఏదైనా తెలియని మాత్ర వేసుకునే ముందు ఎల్లప్పుడూ మీ ఫార్మసిస్ట్ లేదా డాక్టర్‌తో నిర్ధారించుకోండి.',
      uploadLabel: 'మాత్ర ఫోటో అప్‌లోడ్ చేయండి (ఐచ్ఛికం)',
      tapToUpload: 'మాత్ర ఫోటో తీయడానికి లేదా అప్‌లోడ్ చేయడానికి నొక్కండి',
      plainSurfaceTip: 'మంచి వెలుతురులో తెల్లని ఉపరితలంపై మాత్ర ఉంచండి',
      removePhoto: 'ఫోటో తీసివేయి',
      colorLabel: 'రంగు',
      colorPlaceholder: 'ఉదా. తెలుపు, నీలం',
      shapeLabel: 'ఆకారం',
      shapePlaceholder: 'ఉదా. అండాకారం, గుండ్రని',
      imprintLabel: 'మాత్రపై అక్షరాలు / సంఖ్యలు',
      imprintPlaceholder: 'ఉదా. AZ 500',
      notesLabel: 'అదనపు గమనికలు',
      notesPlaceholder: 'ఉదా. సోమవారం సాయంత్రం బాక్స్‌లో దొరికింది',
      matchBtn: 'మాత్రను గుర్తించు',
      matchingBtn: 'మీ మందులతో పోల్చుతోంది...',
      matchResultTitle: 'సరిపోలిక ఫలితం',
      confidencePrefix: 'నమ్మకం స్థాయి:',
      confidenceLevels: {
        high: 'అధికం',
        medium: 'మధ్యస్థం',
        low: 'తక్కువ',
        none: 'లేదు',
      },
      visualAssessment: 'దృశ్య పరిశీలన',
      reasoning: 'వివరణ',
      activeMedicinesTitle: 'మీ యాక్టివ్ సేవ్ చేసిన మందులు',
      activeMedicinesTip:
        'చిట్కా: మందుల షెడ్యూలర్‌లో మాత్ర రంగు, ఆకారం మరియు గుర్తును జతచేస్తే గుర్తింపు మరింత కచ్చితంగా ఉంటుంది.',
      imageTooLarge: 'మాత్ర ఫోటో 4 MB కంటే తక్కువగా ఉండాలి.',
    },
    healthTwin: {
      subtitle:
        'మీ రోజువారీ మందుల సమయపాలన, ఆరోగ్య రీడింగ్స్ మరియు క్రమం యొక్క పూర్తి చిత్రం.',
      generateBtn: 'రోజువారీ ఆరోగ్య సూచనలు పొందండి',
      generatingBtn: 'విశ్లేషిస్తోంది...',
      profileTwinTitle: 'రోగి ప్రొఫైల్ ట్విన్',
      activeMedicinesSuffix: 'యాక్టివ్ మందులు',
      healthNotesPrefix: 'ఆరోగ్య గమనికలు:',
      noHealthNotes: 'సెట్టింగ్స్‌లో ఇంకా ఏమీ జోడించలేదు.',
      consistencyTitle: 'మందుల క్రమబద్ధత',
      consistencyDesc: 'గత 7 రోజులలో షెడ్యూల్ చేసిన డోసులలో వేసుకున్న వాటి ఆధారంగా.',
      latestVitalsTitle: 'తాజా ఆరోగ్య రీడింగ్స్',
      recordedPrefix: 'నమోదు తేదీ',
      noVitalsYet: 'ఇక్కడ చూడటానికి రోజువారీ ఆరోగ్య విశ్లేషణలో BP లేదా షుగర్ నమోదు చేయండి.',
      rhythmTitle: '24-గంటల మందుల చక్రం',
      noDosesScheduled: 'డోసులు షెడ్యూల్ లేవు',
      bucketMorning: 'ఉదయం (05:00 – 11:59)',
      bucketAfternoon: 'మధ్యాహ్నం (12:00 – 16:59)',
      bucketEvening: 'సాయంత్రం (17:00 – 20:59)',
      bucketNight: 'రాత్రి (21:00 – 04:59)',
      insightsTitle: 'వ్యక్తిగత రోజువారీ ఆరోగ్య మార్గదర్శకం',
      focusAreasTitle: 'ముఖ్యమైన జాగ్రత్తలు',
      practicalTipsTitle: 'రోజువారీ చిట్కాలు',
    },
    assistant: {
      subtitle: 'మీ మందులు, భోజన సమయాలు మరియు రోజువారీ అలవాట్ల గురించి సులభమైన ప్రశ్నలు అడగండి.',
      clearChat: 'చాట్ క్లియర్ చేయి',
      emptyTitle: 'ఈ రోజు నేను మీకు ఎలా సహాయపడగలను?',
      emptyDesc: 'పైన ఉన్న ప్రశ్నను ఎంచుకోండి లేదా తెలుగు, హిందీ లేదా ఇంగ్లీష్‌లో అడగండి.',
      thinking: 'ఆలోచిస్తోంది...',
      inputPlaceholder: 'మీ మందుల గురించి ప్రశ్న అడగండి...',
      sendBtn: 'పంపు',
      starterQuestions: [
        'ఈ రోజు నాకు ఏ మందులు షెడ్యూల్ చేయబడ్డాయి?',
        'నా మందులలో ఏవి భోజనంతో లేదా భోజనం తర్వాత వేసుకోవాలి?',
        'నేను పొరపాటున ఒక డోస్ మిస్ అయితే ఏమి చేయాలి?',
        'నా మందుల గురించి సులభమైన మాటల్లో వివరించండి.',
      ],
    },
    voice: {
      subtitle:
        'పెద్ద మైక్రోఫోన్ బటన్ నొక్కి మీ మందుల గురించి అడగండి లేదా మందు వేసుకున్నట్లు చెప్పండి.',
      stopBtn: 'ఆపు',
      waitBtn: 'ఆగండి...',
      tapToSpeakBtn: 'మాట్లాడటానికి నొక్కండి',
      listeningHint: 'వింటోంది... మీరు మాట్లాడటం పూర్తయ్యాక ఆపు నొక్కండి.',
      languagesHint: 'తెలుగు, హిందీ మరియు ఇంగ్లీష్ వాయిస్ ఆదేశాలకు మద్దతు ఉంది.',
      tapCommandLabel: 'లేదా ఈ ఆదేశాన్ని నొక్కండి:',
      typePlaceholder: 'లేదా వాయిస్ ఆదేశాన్ని ఇక్కడ టైప్ చేయండి...',
      askBtn: 'అడుగు',
      youSaidLabel: 'మీరు అన్నది',
      replyLabel: 'సహాయకుడి సమాధానం',
      speakAgainBtn: 'మళ్ళీ వినండి',
      updatedAutoMsg: 'మీ మందుల షెడ్యూల్ స్వయంచాలకంగా అప్‌డేట్ చేయబడింది.',
      micUnavailable: 'మైక్రోఫోన్ అనుమతి లేదు. మీరు క్రింద టైప్ చేయవచ్చు లేదా నొక్కవచ్చు.',
      noHearMsg: 'స్పష్టంగా వినిపించలేదు. దయచేసి మళ్ళీ మాట్లాడండి.',
      examples: [
        'ఈ రోజు నా తదుపరి మందు ఏది?',
        'నేను ఇప్పుడే ఉదయం మందు వేసుకున్నాను',
        'ఈ రోజు నా పూర్తి షెడ్యూల్ చదవండి',
      ],
    },
    caregiver: {
      subtitle:
        'సమ్మతితో కుటుంబ సంరక్షకుల షేరింగ్, మిస్ అయిన డోస్ అలర్ట్లు మరియు SOS నోటిఫికేషన్లను నిర్వహించండి.',
      myCaregiversTab: 'నా సంరక్షకులు',
      monitoringTab: 'నేను పర్యవేక్షించే రోగులు',
      linkFormTitle: 'కుటుంబ సంరక్షకుడిని జోడించండి',
      nameLabel: 'సంరక్షకుడి పూర్తి పేరు *',
      namePlaceholder: 'ఉదా. అనన్య రావు',
      emailLabel: 'సంరక్షకుడి ఇమెయిల్ *',
      emailPlaceholder: 'caregiver@example.com',
      relationshipLabel: 'బంధుత్వం',
      relationshipPlaceholder: 'ఉదా. కూతురు, జీవిత భాగస్వామి, నర్సు',
      consentTitle: 'రోగి అనుమతి ఇవ్వండి',
      consentDesc: 'ఈ సంరక్షకుడితో ఈ రోజు మందుల క్రమం మరియు షెడ్యూల్‌ను పంచుకోవడానికి.',
      notifyMissedLabel: 'మందు మిస్ అయినప్పుడు తెలియజేయి',
      notifySosLabel: 'అత్యవసర SOS సమయంలో వెంటనే తెలియజేయి',
      saveCaregiverBtn: 'సంరక్షకుడిని సేవ్ చేసి కోడ్ సృష్టించు',
      linkingBtn: 'జోడిస్తోంది...',
      linkedSuccess: 'మీ అనుమతులతో సంరక్షకుడు జోడించబడ్డారు.',
      linkedListTitle: 'జోడించిన సంరక్షకులు',
      noLinked: 'ఇంకా సంరక్షకులు జోడించలేదు. ఎడమవైపు నమ్మకమైన కుటుంబ సభ్యుడిని జోడించండి.',
      inviteCodePrefix: 'ఆహ్వాన కోడ్:',
      consentActive: 'రోగి అనుమతి సక్రియంగా ఉంది',
      consentPaused: 'అనుమతి నిలిపివేయబడింది',
      pauseConsent: 'అనుమతి ఆపు',
      grantConsent: 'అనుమతి ఇవ్వు',
      alertsSentTitle: 'పంపిన సంరక్షకుల నోటిఫికేషన్లు',
      noAlertsSent: 'ఇంకా మిస్ అయిన డోస్ లేదా SOS అలర్ట్లు పంపలేదు.',
      acknowledged: 'చూశారు',
      acknowledgeBtn: 'గుర్తించండి',
      joinCodeLabel: 'రోగి ఆహ్వాన కోడ్ నమోదు చేయండి (ఉదా. MT-A1B2-C3D4)',
      connectPatientBtn: 'రోగికి కనెక్ట్ అవ్వండి',
      connectingBtn: 'కలుపుతోంది...',
      joinSuccess: 'రోగితో విజయవంతంగా అనుసంధానమైంది.',
      noPatientsTitle: 'మీ ఖాతాకు ఇంకా అనుమతి ఉన్న రోగులు లేరు',
      noPatientsDesc:
        'మీ కుటుంబ సభ్యుడిని వారి సంరక్షకుల పోర్టల్‌లో మీ ఇమెయిల్ జోడించమని లేదా ఆహ్వాన కోడ్ ఇవ్వమని అడగండి.',
      phonePrefix: 'ఫోన్:',
      activeAlertsTitle: 'సక్రియ అలర్ట్లు',
      defaultRelationship: 'కూతురు / కొడుకు',
      removeCaregiverAria: 'సంరక్షకుడిని తొలగించు',
    },
    sos: {
      subtitle:
        'మీ సంరక్షకులకు తక్షణ అత్యవసర అలర్ట్ పంపండి మరియు ఒక్క ట్యాప్‌తో అత్యవసర ఫోన్ నంబర్లకు కాల్ చేయండి.',
      dispatchedTitle: 'అత్యవసర SOS పంపబడింది',
      dispatchedPrefix: 'అలర్ట్ నమోదు చేసి వీరికి పంపబడింది:',
      locationLabel: 'ప్రస్తుత ప్రదేశం',
      locationPlaceholder: 'ఇంటి చిరునామా లేదా గది',
      useGpsBtn: 'GPS వాడు',
      notesLabel: 'అత్యవసర గమనిక',
      notesPlaceholder: 'ఏ సహాయం కావాలో రాయండి',
      activateBtn: 'అత్యవసర SOS ప్రారంభించండి',
      confirmPrompt: 'మీ సంరక్షకులకు అత్యవసర SOS అలర్ట్ పంపాలా?',
      confirmBtn: 'అవును, ఇప్పుడే SOS పంపు',
      quickContactsTitle: 'తక్షణ అత్యవసర నంబర్లు',
      callPrefix: 'కాల్ చేయి:',
      emergencyContactFallback: 'అత్యవసర సంప్రదింపు',
      noEmergencyPhone: 'అత్యవసర ఫోన్ నంబర్ ఇంకా సేవ్ చేయలేదు. సెట్టింగ్స్‌లో జోడించండి.',
      dialServicesBtn: 'స్థానిక అత్యవసర సేవలకు కాల్ చేయండి (112 / 911)',
      historyTitle: 'SOS అలర్ట్ చరిత్ర',
      noHistory: 'అత్యవసర SOS అలర్ట్లు ఏవీ లేవు.',
      triggeredPrefix: 'పంపిన సమయం',
      markResolvedBtn: 'పరిష్కారమైందిగా గుర్తించు',
      resolvedLabel: 'పరిష్కారమైంది',
      defaultLocation: 'ఇల్లు',
      defaultNotes: 'తక్షణ సహాయం అవసరం',
      emergencyRecordCreated: 'అత్యవసర రికార్డు సృష్టించబడింది',
      geoUnsupported: 'ఈ బ్రౌజర్‌లో లొకేషన్ గుర్తింపుకు మద్దతు లేదు.',
      geoFailed: 'GPS లొకేషన్ చదవలేకపోయాము. దయచేసి మీ చిరునామా టైప్ చేయండి.',
      callingPrefix: 'అత్యవసర నంబర్‌కు కాల్ చేస్తోంది:',
      callNowBtn: 'ఇప్పుడే కాల్ చేయి',
      callFallbackNotice:
        'మీ పరికరం స్వయంచాలకంగా ఫోన్ యాప్‌ను తెరవకపోతే, క్రింది ఇప్పుడే కాల్ చేయి బటన్ నొక్కండి.',
      emergencyPhoneInputLabel: 'SOS నొక్కినప్పుడు కాల్ చేయాల్సిన అత్యవసర నంబర్',
      savePhoneBtn: 'నంబర్ సేవ్ చేయి',
      phoneSavedMsg: 'అత్యవసర ఫోన్ నంబర్ సేవ్ చేయబడింది.',
      dashboardNote: 'డాష్‌బోర్డ్ నుండి అత్యవసర SOS పంపబడింది',
    },
    settings: {
      subtitle: 'మీ ప్రొఫైల్, అత్యవసర నంబర్, భాష, థీమ్ మరియు పెద్ద అక్షరాల సెట్టింగ్స్ మార్చండి.',
      savedSuccess: 'ప్రొఫైల్ మరియు సెట్టింగ్స్ సేవ్ చేయబడ్డాయి.',
      pwChangedSuccess: 'పాస్‌వర్డ్ విజయవంతంగా మార్చబడింది.',
      profileTitle: 'రోగి ప్రొఫైల్ సమాచారం',
      fullNameLabel: 'పూర్తి పేరు *',
      emailLabel: 'ఇమెయిల్ చిరునామా',
      ageLabel: 'వయస్సు',
      genderLabel: 'లింగం (ఐచ్ఛికం)',
      emergencyContactLabel: 'అత్యవసర సంప్రదింపు పేరు',
      emergencyPhoneLabel: 'అత్యవసర ఫోన్',
      languageLabel: 'ఇష్టమైన భాష',
      timezoneLabel: 'టైమ్ జోన్',
      healthInfoLabel: 'ఆరోగ్య సమస్యలు, అలర్జీలు & డాక్టర్ గమనికలు (ఐచ్ఛికం)',
      healthInfoPlaceholder: 'అలర్జీలు, రక్త వర్గం, దీర్ఘకాలిక సమస్యలు, డాక్టర్ పేరు...',
      displayTitle: 'డిస్‌ప్లే మరియు సులభ వినియోగం',
      colorThemeLabel: 'కలర్ థీమ్',
      largeTextDesc: 'అన్ని స్క్రీన్లలో అక్షరాల పరిమాణం పెంచుతుంది',
      soundChimeLabel: 'రిమైండర్ అలారం శబ్దం',
      soundChimeDesc: 'మందు సమయం అయినప్పుడు అలారం శబ్దం వినిపిస్తుంది',
      testAlarmBtn: 'అలారం శబ్దం పరీక్షించు',
      passwordTitle: 'ఖాతా పాస్‌వర్డ్',
      currentPwLabel: 'ప్రస్తుత పాస్‌వర్డ్',
      newPwLabel: 'కొత్త పాస్‌వర్డ్ (6+ అక్షరాలు)',
      updatePwBtn: 'పాస్‌వర్డ్ అప్‌డేట్ చేయి',
      updatingPwBtn: 'అప్‌డేట్ అవుతోంది...',
      langEn: 'ఇంగ్లీష్ (English)',
      langTe: 'తెలుగు',
      langHi: 'హిందీ (हिन्दी)',
    },
  },

  hi: {
    appName: 'मेडीट्रैक रिमाइंडर',
    nav: {
      dashboard: 'डैशबोर्ड',
      scheduler: 'दवा शेड्यूलर',
      scanner: 'पर्चा स्कैनर',
      analytics: 'दैनिक स्वास्थ्य विश्लेषण',
      'pill-matcher': 'स्मार्ट पिल मैचर',
      'health-twin': 'डिजिटल हेल्थ ट्विन',
      assistant: 'AI स्वास्थ्य सहायक',
      voice: 'वॉयस असिस्टेंट',
      caregiver: 'देखभालकर्ता पोर्टल',
      sos: 'आपातकालीन SOS',
      settings: 'सेटिंग्स',
      logout: 'लॉग आउट',
    },
    header: {
      openMenu: 'मेनू खोलें',
      closeMenu: 'मेनू बंद करें',
      toggleTheme: 'लाइट और डार्क थीम बदलें',
      language: 'भाषा',
      reminderTimeFor: 'आपकी दवा लेने का समय हो गया है:',
      reminderInstruction: 'निर्देश:',
      dismissReminder: 'रिमाइंडर हटाएं',
      stopAlarm: 'अलार्म बंद करें',
      testAlarm: 'अलार्म जांचें',
    },
    common: {
      addMedicine: 'दवा जोड़ें',
      save: 'बदलाव सहेजें',
      saving: 'सहेजा जा रहा है...',
      cancel: 'रद्द करें',
      delete: 'हटाएं',
      edit: 'संपादित करें',
      pause: 'रोकें',
      resume: 'फिर शुरू करें',
      paused: 'रुका हुआ',
      loading: 'आपका डेटा लोड हो रहा है...',
      markTaken: 'दवा ली गई',
      skip: 'छोड़ें',
      markMissed: 'छूट गई चिह्नित करें',
      taken: 'ली गई',
      upcoming: 'आगामी',
      missed: 'छूट गई',
      skipped: 'छोड़ी गई',
      beforeFood: 'भोजन से पहले',
      afterFood: 'भोजन के बाद',
      withFood: 'भोजन के साथ',
      emptyStomach: 'खाली पेट',
      beforeSleep: 'सोने से पहले',
      listen: 'सुनें',
      stopAudio: 'रोकें',
      emergencySos: 'आपातकालीन SOS',
      lightMode: 'लाइट',
      darkMode: 'डार्क',
      largeText: 'बड़ा टेक्स्ट',
      noMedicinesTitle: 'अभी तक कोई दवा नहीं जोड़ी गई',
      noMedicinesDesc:
        'समय पर रिमाइंडर पाने और हर खुराक को ट्रैक करने के लिए अपनी दैनिक दवाएं जोड़ें या पर्चा स्कैन करें।',
      remove: 'हटाएं',
      close: 'बंद करें',
      agePrefix: 'आयु',
      atTime: 'समय',
      actionFailed: 'कुछ गलत हो गया। कृपया पुनः प्रयास करें।',
    },
    units: {
      mg: 'mg',
      ml: 'ml',
      tablet: 'गोली',
      capsule: 'कैप्सूल',
      drops: 'बूंदें',
      IU: 'IU',
    },
    frequencies: {
      once_daily: 'दिन में एक बार',
      twice_daily: 'दिन में दो बार',
      three_times_daily: 'दिन में तीन बार',
      custom_days: 'सप्ताह के विशेष दिन',
      custom_frequency: 'कस्टम रिमाइंडर समय',
    },
    weekdays: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
    auth: {
      heroTitle: 'हर दिन के लिए शांत और भरोसेमंद दवा देखभाल।',
      heroSubtitle:
        'स्पष्ट रिमाइंडर, एक-टैप खुराक लॉगिंग, पर्चा स्कैनिंग, देखभालकर्ता अपडेट और तुरंत SOS सहायता।',
      feature1Title: 'आसान दैनिक समय',
      feature1Desc: 'भोजन से पहले या बाद के बड़े और स्पष्ट शेड्यूल के साथ मधुर ध्वनि अलर्ट।',
      feature2Title: 'परिवार देखभालकर्ता सिंक',
      feature2Desc: 'आपकी सहमति से छूटी हुई खुराक या SOS पर परिवार को तुरंत सूचना।',
      feature3Title: 'बहुभाषी देखभाल',
      feature3Desc: 'अंग्रेजी, तेलुगु और हिंदी में पूर्ण सहायता और स्पष्ट वॉयस मार्गदर्शन।',
      signInTitle: 'मेडीट्रैक रिमाइंडर में साइन इन करें',
      registerTitle: 'अपना रोगी या देखभालकर्ता खाता बनाएं',
      resetTitle: 'पासवर्ड रीसेट करें',
      signInSubtitle: 'अपना दवा शेड्यूल देखने के लिए ईमेल और पासवर्ड दर्ज करें।',
      registerSubtitle:
        'नीचे अपनी प्रोफ़ाइल जानकारी भरें ताकि रिमाइंडर आपके समय क्षेत्र से मेल खाएं।',
      resetSubtitle: 'नया पासवर्ड चुनने के लिए अपना खाता ईमेल सत्यापित करें।',
      signInBtn: 'साइन इन करें',
      createAccountBtn: 'खाता बनाएं',
      forgotPassword: 'पासवर्ड भूल गए?',
      backToSignIn: 'साइन इन पर वापस जाएं',
      switchRegister: 'नए हैं? खाता बनाएं',
      switchSignIn: 'पहले से खाता है? साइन इन करें',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
      showPassword: 'पासवर्ड दिखाएं',
      hidePassword: 'पासवर्ड छिपाएं',
      accountRoleLabel: 'खाता भूमिका',
      patientRole: 'रोगी',
      caregiverRole: 'देखभालकर्ता',
      fullNameLabel: 'पूरा नाम *',
      fullNamePlaceholder: 'उदा. लक्ष्मी राव',
      ageLabel: 'आयु',
      genderLabel: 'लिंग (वैकल्पिक)',
      genderPreferNot: 'बताना नहीं चाहते',
      genderFemale: 'महिला',
      genderMale: 'पुरुष',
      genderOther: 'अन्य',
      emergencyContactLabel: 'आपातकालीन संपर्क नाम',
      emergencyContactPlaceholder: 'परिवार के सदस्य का नाम',
      emergencyPhoneLabel: 'आपातकालीन फोन',
      passwordCreateLabel: 'पासवर्ड (6+ अक्षर) *',
      passwordCreatePlaceholder: 'नया पासवर्ड बनाएं',
      timezoneLabel: 'समय क्षेत्र',
      healthInfoLabel: 'स्वास्थ्य जानकारी (एलर्जी, ब्लड ग्रुप, समस्याएं - वैकल्पिक)',
      healthInfoPlaceholder: 'उदा. मधुमेह, पेनिसिलिन एलर्जी, डॉ. शर्मा',
      registeredEmailLabel: 'पंजीकृत ईमेल पता',
      generateResetCodeBtn: 'रीसेट कोड प्राप्त करें',
      verificationCodeLabel: '6-अंकीय सत्यापन कोड',
      verificationCodeHint: 'सत्यापन कोड:',
      newPasswordLabel: 'नया पासवर्ड (6+ अक्षर)',
      updatePasswordBtn: 'पासवर्ड अपडेट करें',
      resetPasswordFor: 'पासवर्ड रीसेट करें:',
      welcomeNewAccountMsg:
        'स्वागत है! इस ईमेल से अभी कोई खाता नहीं है — खाता बनाने के लिए नीचे अपना नाम दर्ज करें।',
    },
    dashboard: {
      welcome: 'वापसी पर स्वागत है',
      nextReminder: 'अगली दवा का रिमाइंडर',
      noNextReminder: 'आज की सभी खुराक पूरी हो गई हैं या कोई शेड्यूल नहीं है।',
      dosesTaken: 'आज ली गई खुराक',
      upcomingDoses: 'आगामी खुराक',
      missedDoses: 'छूटी हुई खुराक',
      adherenceRate: '7-दिन का पालन',
      todaysMedicines: 'आज की निर्धारित दवाएं',
      noDosesToday: 'आज के लिए कोई खुराक निर्धारित नहीं है।',
      weeklyChart: 'साप्ताहिक दवा पालन चार्ट',
      recentActivity: 'हाल की दवा गतिविधि',
      recentActivityEmpty: 'आपकी खुराक की पुष्टि और समय यहाँ दिखाई देंगे।',
      scheduledPrefix: 'निर्धारित',
      caregiverStatus: 'देखभालकर्ता स्थिति',
      linkedCaregivers: 'सहमति से जुड़े देखभालकर्ता',
      noCaregivers: 'अभी कोई देखभालकर्ता नहीं जुड़ा है। सुरक्षा अलर्ट के लिए परिवार के सदस्य को जोड़ें।',
      manageCaregivers: 'देखभालकर्ता पोर्टल खोलें',
      overviewTab: 'सारांश',
      historyTab: 'दवा इतिहास',
      historyTitle: '30-दिन का दवा इतिहास टाइमलाइन',
      historySubtitle:
        'पिछले 30 दिनों में प्रत्येक खुराक को ली गई चिह्नित करने का सटीक समय।',
      historyTotalTaken: 'ली गई खुराक (30 दिन)',
      historyActiveDays: 'दर्ज किए गए दिन',
      historyRangeLabel: 'इतिहास अवधि',
      historyFilterAll: 'सभी दवाएं',
      historySearchPlaceholder: 'दवा के नाम से खोजें...',
      historyTakenAtPrefix: 'ली गई सटीक समय',
      historyScheduledSlot: 'निर्धारित समय',
      historyEmptyTitle: 'पिछले 30 दिनों में कोई ली गई खुराक दर्ज नहीं है',
      historyEmptyDesc:
        'जब आप किसी निर्धारित दवा को ली गई के रूप में चिह्नित करेंगे, तो सटीक तारीख और समय इस 30-दिन की टाइमलाइन पर दिखाई देगा।',
      historyBackToOverview: 'सारांश पर वापस जाएं',
      historyDosesOnDay: 'खुराक ली गई',
      historyNotePrefix: 'नोट',
    },
    scheduler: {
      subtitle: 'दैनिक और साप्ताहिक दवाएं, भोजन निर्देश और खुराक पुष्टि प्रबंधित करें।',
      dailySchedule: 'दैनिक शेड्यूल',
      weeklyView: 'साप्ताहिक दृश्य',
      todayHeading: 'आज',
      noDosesWeek: 'अगले 7 दिनों के लिए कोई निर्धारित खुराक नहीं है।',
      dosesCountSuffix: 'खुराक',
      allSavedTitle: 'सभी सहेजी गई दवाएं',
      noSavedYet: 'अभी तक कोई दवा नहीं जोड़ी गई है। शुरू करने के लिए ऊपर "दवा जोड़ें" दबाएं।',
      timesPrefix: 'समय:',
      startPrefix: 'शुरुआत:',
      endPrefix: 'समाप्ति:',
      refPrefix: 'संदर्भ:',
      colorPrefix: 'रंग:',
      shapePrefix: 'आकार:',
      imprintPrefix: 'निशान:',
      editPrefix: 'संपादित करें',
      medicineNameLabel: 'दवा का नाम *',
      medicineNamePlaceholder: 'उदा. मेटफॉर्मिन',
      dosageLabel: 'खुराक *',
      dosagePlaceholder: 'उदा. 500',
      dosageUnitLabel: 'खुराक इकाई *',
      frequencyLabel: 'आवृत्ति',
      reminderTimesLabel: 'रिमाइंडर समय *',
      addAnotherTime: '+ एक और समय जोड़ें',
      daysOfWeekLabel: 'सप्ताह के दिन',
      startDateLabel: 'शुरू करने की तारीख *',
      endDateLabel: 'समाप्ति तारीख (वैकल्पिक)',
      instructionsLabel: 'भोजन / उपयोग निर्देश',
      instructionsPlaceholder: 'उदा. भोजन के बाद',
      prescriptionRefLabel: 'पर्चा संदर्भ (वैकल्पिक)',
      prescriptionRefPlaceholder: 'उदा. डॉ. पटेल RX-204',
      pillColorLabel: 'गोली का रंग (वैकल्पिक)',
      pillColorPlaceholder: 'उदा. सफेद',
      pillShapeLabel: 'गोली का आकार (वैकल्पिक)',
      pillShapePlaceholder: 'उदा. अंडाकार',
      pillImprintLabel: 'गोली पर लिखावट (वैकल्पिक)',
      pillImprintPlaceholder: 'उदा. M500',
      medicinePhotoLabel: 'दवा की फोटो (वैकल्पिक)',
      uploadPhoto: 'फोटो अपलोड करें',
      updatedMsg: 'दवा शेड्यूल अपडेट किया गया।',
      addedMsg: 'दवा आपके शेड्यूल में जोड़ी गई।',
      pausedMsg: 'दवा रोकी गई।',
      resumedMsg: 'दवा फिर शुरू की गई।',
      deletedMsg: 'दवा हटाई गई।',
      dismissAria: 'बंद करें',
      closeModalAria: 'विंडो बंद करें',
      removeTimeAria: 'समय हटाएं',
      imageTooLarge: 'दवा की फोटो 2 MB से कम होनी चाहिए।',
      alarmClockLabel: 'अलार्म घड़ी:',
      syncTimezoneBtn: 'डिवाइस समय उपयोग करें',
      timezoneSyncedMsg: 'अलार्म घड़ी आपके डिवाइस के समय क्षेत्र से सिंक हो गई है।',
    },
    scanner: {
      subtitle:
        'दवाएं स्वचालित रूप से निकालने के लिए पर्चे की स्पष्ट फोटो अपलोड करें या टेक्स्ट पेस्ट करें।',
      titleLabel: 'पर्चा शीर्षक / नाम',
      titleDefault: 'डॉक्टर का पर्चा',
      titlePlaceholder: 'उदा. हृदय जांच फॉलो-अप',
      uploadHeading: '1. पर्चे की फोटो या PDF अपलोड करें',
      choosePhoto: 'पर्चे की फोटो या PDF चुनें',
      maxSize: 'फोटो स्वतः अनुकूलित · PDF 10 MB तक',
      clearImage: 'फ़ाइल हटाएं',
      pasteHeading: '2. या पर्चे का टेक्स्ट पेस्ट / टाइप करें',
      pastePlaceholder:
        'उदाहरण: Tab. Metformin 500mg भोजन के बाद दिन में दो बार...',
      analyzeBtn: 'पर्चा स्कैन व विश्लेषण करें',
      analyzingBtn: 'स्कैन और विश्लेषण हो रहा है...',
      savedTitle: 'सहेजे गए पर्चे',
      emptyTitle: 'अभी तक कोई पर्चा स्कैन नहीं किया गया',
      emptyDesc: 'दवाएं और विश्लेषण निकालने के लिए ऊपर फोटो/PDF या टेक्स्ट दें।',
      doctorPrefix: 'डॉक्टर:',
      clinicPrefix: 'क्लिनिक:',
      datePrefix: 'तारीख:',
      scannedPrefix: 'स्कैन किया गया',
      addedToSchedule: 'शेड्यूल में जोड़ा गया',
      addToSchedule: 'दवा शेड्यूल में जोड़ें',
      addAllToSchedule: 'सभी को शेड्यूल में जोड़ें',
      addedAllSuccess: 'निकाली गई सभी दवाएं आपके शेड्यूल में जोड़ दी गईं।',
      scanSuccess: 'पर्चे का विश्लेषण पूरा हुआ। नीचे विवरण की समीक्षा करें और दवाएं जोड़ें।',
      addedSuccess: 'आपके दवा शेड्यूलर में जोड़ा गया।',
      followDoctor: 'डॉक्टर की सलाह मानें',
      timesPrefix: 'समय:',
      imageTooLarge: 'फ़ाइल 10 MB से छोटी होनी चाहिए।',
      takePhotoBtn: 'कैमरे से फोटो खींचें',
      pdfSelected: 'PDF पर्चा तैयार है',
      optimizingImage: 'साफ़ पढ़ाई के लिए फोटो तैयार की जा रही है...',
      reanalyzeBtn: 'पुनः विश्लेषण करें',
      reanalyzingBtn: 'पुनः विश्लेषण हो रहा है...',
      reanalyzeSuccess: 'ताज़ा विवरण के साथ पर्चे का पुनः विश्लेषण हो गया।',
      diagnosisLabel: 'समस्या / उद्देश्य',
      analysisSummaryLabel: 'चिकित्सीय सारांश',
      medicinesExtractedLabel: 'निकाली गई दवाएं',
      noMedicinesFound:
        'दवाएं स्पष्ट रूप से नहीं पढ़ी जा सकीं। कृपया अच्छी रोशनी में साफ़ फोटो अपलोड करें या टेक्स्ट टाइप करें।',
      precautionsTitle: 'सुरक्षा सावधानियाँ व देखभाल निर्देश',
      followUpTitle: 'फ़ॉलो-अप व जांच',
      durationDaysSuffix: 'दिन',
      purposePrefix: 'उपयोग:',
      viewDocumentBtn: 'पर्चा देखें',
      hideDocumentBtn: 'पर्चा छिपाएं',
      readabilityLabels: {
        clear: 'साफ़ स्कैन',
        partially_unclear: 'आंशिक पढ़ाई — खुराक जांचें',
        unclear: 'अस्पष्ट फोटो — कृपया दोबारा लें',
      },
    },
    analytics: {
      subtitle: 'रक्तचाप, शुगर और दैनिक स्वास्थ्य के साथ दवा पालन ट्रैक करें।',
      daysSuffix: 'दिन',
      adherenceRateTitle: 'दवा पालन दर (%)',
      avgSuffix: '% औसत',
      dailyBreakdownTitle: 'दैनिक खुराक विवरण',
      takenSuffix: 'ली गई',
      logVitalsTitle: 'दैनिक स्वास्थ्य रीडिंग दर्ज करें',
      dateLabel: 'तारीख',
      systolicLabel: 'सिस्टोलिक BP (mmHg)',
      diastolicLabel: 'डायस्टोलिक BP (mmHg)',
      bloodSugarLabel: 'ब्लड शुगर (mg/dL)',
      heartRateLabel: 'हृदय गति (bpm)',
      moodLabel: 'आज आप कैसा महसूस कर रहे हैं?',
      moodGood: 'अच्छा महसूस हो रहा है',
      moodNormal: 'सामान्य',
      moodTired: 'थका हुआ',
      moodUnwell: 'चक्कर या अस्वस्थ महसूस',
      notesLabel: 'नोट्स (वैकल्पिक)',
      notesPlaceholder: 'उदा. सुबह खाली पेट जांच',
      saveReadingBtn: 'स्वास्थ्य रीडिंग सहेजें',
      savedSuccess: 'स्वास्थ्य रीडिंग सहेजी गई।',
      vitalsHistoryTitle: 'स्वास्थ्य रीडिंग इतिहास',
      vitalsEmpty: 'अभी तक कोई स्वास्थ्य रीडिंग नहीं। बाईं ओर BP या शुगर दर्ज करें।',
      bpPrefix: 'BP',
      sugarPrefix: 'शुगर',
      hrPrefix: 'हृदय गति',
      adherenceSeries: 'पालन %',
      systolicChart: 'सिस्टोलिक BP',
      sugarChart: 'ब्लड शुगर',
      hrChart: 'हृदय गति',
      loggedFallback: 'दर्ज',
      deleteReadingAria: 'रीडिंग हटाएं',
    },
    pillMatcher: {
      subtitle:
        'फोटो या दृश्य संकेतों का उपयोग करके खुली गोली को अपनी सक्रिय सहेजी गई दवाओं से मिलाएं।',
      safetyReminder:
        'सुरक्षा चेतावनी: किसी भी खुली या अनजान गोली को लेने से पहले हमेशा अपने फार्मासिस्ट या डॉक्टर से पुष्टि करें।',
      uploadLabel: 'गोली की फोटो अपलोड करें (वैकल्पिक)',
      tapToUpload: 'गोली की फोटो खींचने या अपलोड करने के लिए टैप करें',
      plainSurfaceTip: 'अच्छी रोशनी में सादे सतह पर गोली रखें',
      removePhoto: 'फोटो हटाएं',
      colorLabel: 'रंग',
      colorPlaceholder: 'उदा. सफेद, नीला',
      shapeLabel: 'आकार',
      shapePlaceholder: 'उदा. अंडाकार, गोल',
      imprintLabel: 'गोली पर निशान / अक्षर',
      imprintPlaceholder: 'उदा. AZ 500',
      notesLabel: 'अतिरिक्त नोट्स',
      notesPlaceholder: 'उदा. सोमवार शाम के डिब्बे में मिली',
      matchBtn: 'गोली मिलाएं',
      matchingBtn: 'आपकी दवाओं से मिलान हो रहा है...',
      matchResultTitle: 'मिलान परिणाम',
      confidencePrefix: 'विश्वास स्तर:',
      confidenceLevels: {
        high: 'उच्च',
        medium: 'मध्यम',
        low: 'कम',
        none: 'कोई नहीं',
      },
      visualAssessment: 'दृश्य आकलन',
      reasoning: 'कारण',
      activeMedicinesTitle: 'आपकी सक्रिय सहेजी गई दवाएं',
      activeMedicinesTip:
        'सुझाव: दवा शेड्यूलर में गोली का रंग, आकार और निशान जोड़ने से मिलान अधिक सटीक होता है।',
      imageTooLarge: 'गोली की फोटो 4 MB से कम होनी चाहिए।',
    },
    healthTwin: {
      subtitle: 'आपकी दैनिक दवा लय, स्वास्थ्य रीडिंग और पालन प्रोफ़ाइल का एकीकृत दृश्य।',
      generateBtn: 'दैनिक रूटीन सुझाव प्राप्त करें',
      generatingBtn: 'विश्लेषण हो रहा है...',
      profileTwinTitle: 'रोगी प्रोफ़ाइल ट्विन',
      activeMedicinesSuffix: 'सक्रिय दवाएं',
      healthNotesPrefix: 'स्वास्थ्य नोट्स:',
      noHealthNotes: 'सेटिंग्स में अभी कुछ नहीं जोड़ा गया है।',
      consistencyTitle: 'दवा नियमितता',
      consistencyDesc: 'पिछले 7 दिनों में निर्धारित खुराक में से ली गई खुराक के आधार पर।',
      latestVitalsTitle: 'नवीनतम स्वास्थ्य रीडिंग',
      recordedPrefix: 'दर्ज तारीख',
      noVitalsYet: 'यहाँ देखने के लिए दैनिक स्वास्थ्य विश्लेषण में BP या शुगर दर्ज करें।',
      rhythmTitle: '24-घंटे का दवा चक्र',
      noDosesScheduled: 'कोई खुराक निर्धारित नहीं',
      bucketMorning: 'सुबह (05:00 – 11:59)',
      bucketAfternoon: 'दोपहर (12:00 – 16:59)',
      bucketEvening: 'शाम (17:00 – 20:59)',
      bucketNight: 'रात (21:00 – 04:59)',
      insightsTitle: 'व्यक्तिगत दैनिक स्वास्थ्य मार्गदर्शन',
      focusAreasTitle: 'मुख्य देखभाल बिंदु',
      practicalTipsTitle: 'व्यावहारिक दैनिक सुझाव',
    },
    assistant: {
      subtitle: 'अपनी दवाओं, भोजन के समय और दैनिक दिनचर्या के बारे में सरल प्रश्न पूछें।',
      clearChat: 'चैट साफ़ करें',
      emptyTitle: 'आज मैं आपकी क्या मदद कर सकता हूँ?',
      emptyDesc: 'ऊपर दिया प्रश्न चुनें या हिंदी, तेलुगु या अंग्रेजी में पूछें।',
      thinking: 'सोच रहा है...',
      inputPlaceholder: 'अपनी दवाओं के बारे में प्रश्न पूछें...',
      sendBtn: 'भेजें',
      starterQuestions: [
        'आज मेरी कौन-कौन सी दवाएं निर्धारित हैं?',
        'मेरी कौन सी दवाएं भोजन के साथ या बाद में लेनी हैं?',
        'अगर मैं गलती से एक खुराक भूल जाऊं तो क्या करूं?',
        'मेरी दवाओं के बारे में आसान शब्दों में समझाएं।',
      ],
    },
    voice: {
      subtitle:
        'बड़ा माइक्रोफ़ोन बटन दबाएं और अपनी खुराक जांचने या दवा ली गई बताने के लिए स्वाभाविक रूप से बोलें।',
      stopBtn: 'रोकें',
      waitBtn: 'रुकें...',
      tapToSpeakBtn: 'बोलने के लिए टैप करें',
      listeningHint: 'सुन रहा है... बोलना पूरा होने पर रोकें दबाएं।',
      languagesHint: 'हिंदी, तेलुगु और अंग्रेजी वॉयस निर्देशों का समर्थन करता है।',
      tapCommandLabel: 'या कोई बोला गया आदेश टैप करें:',
      typePlaceholder: 'या यहाँ वॉयस आदेश टाइप करें...',
      askBtn: 'पूछें',
      youSaidLabel: 'आपने कहा',
      replyLabel: 'सहायक का उत्तर',
      speakAgainBtn: 'फिर से सुनें',
      updatedAutoMsg: 'आपका दवा शेड्यूल स्वचालित रूप से अपडेट हो गया।',
      micUnavailable: 'माइक्रोफ़ोन अनुमति उपलब्ध नहीं है। आप नीचे टाइप या टैप कर सकते हैं।',
      noHearMsg: 'स्पष्ट सुनाई नहीं दिया। कृपया फिर से बोलें।',
      examples: [
        'आज मेरी अगली दवा कौन सी है?',
        'मैंने अभी सुबह की दवा ली है',
        'आज का मेरा पूरा शेड्यूल पढ़ें',
      ],
    },
    caregiver: {
      subtitle:
        'सहमति-आधारित परिवार देखभालकर्ता साझाकरण, छूटी खुराक अलर्ट और SOS सूचनाएं प्रबंधित करें।',
      myCaregiversTab: 'मेरे देखभालकर्ता',
      monitoringTab: 'रोगी जिनकी मैं देखभाल करता हूँ',
      linkFormTitle: 'परिवार के देखभालकर्ता को जोड़ें',
      nameLabel: 'देखभालकर्ता का पूरा नाम *',
      namePlaceholder: 'उदा. अनन्या राव',
      emailLabel: 'देखभालकर्ता ईमेल *',
      emailPlaceholder: 'caregiver@example.com',
      relationshipLabel: 'रिश्ता',
      relationshipPlaceholder: 'उदा. बेटी, जीवनसाथी, नर्स',
      consentTitle: 'रोगी सहमति दें',
      consentDesc: 'इस देखभालकर्ता के साथ आज का दवा पालन और शेड्यूल साझा करने के लिए।',
      notifyMissedLabel: 'दवा छूटने पर सूचित करें',
      notifySosLabel: 'आपातकालीन SOS पर तुरंत सूचित करें',
      saveCaregiverBtn: 'देखभालकर्ता सहेजें और कोड बनाएं',
      linkingBtn: 'जोड़ा जा रहा है...',
      linkedSuccess: 'आपकी चयनित सहमति के साथ देखभालकर्ता जुड़ गया।',
      linkedListTitle: 'जुड़े हुए देखभालकर्ता',
      noLinked: 'अभी कोई देखभालकर्ता नहीं जुड़ा है। बाईं ओर विश्वसनीय परिवार सदस्य जोड़ें।',
      inviteCodePrefix: 'आमंत्रण कोड:',
      consentActive: 'रोगी सहमति सक्रिय',
      consentPaused: 'सहमति रुकी हुई',
      pauseConsent: 'सहमति रोकें',
      grantConsent: 'सहमति दें',
      alertsSentTitle: 'भेजी गई देखभालकर्ता सूचनाएं',
      noAlertsSent: 'अभी तक कोई छूटी खुराक या SOS अलर्ट नहीं भेजा गया।',
      acknowledged: 'स्वीकृत',
      acknowledgeBtn: 'स्वीकार करें',
      joinCodeLabel: 'रोगी आमंत्रण कोड दर्ज करें (उदा. MT-A1B2-C3D4)',
      connectPatientBtn: 'रोगी से जुड़ें',
      connectingBtn: 'जुड़ रहा है...',
      joinSuccess: 'रोगी से सफलतापूर्वक जुड़ गया।',
      noPatientsTitle: 'आपके खाते से अभी कोई सहमत रोगी नहीं जुड़ा है',
      noPatientsDesc:
        'अपने परिवार के सदस्य से उनके देखभालकर्ता पोर्टल में आपका ईमेल जोड़ने या आमंत्रण कोड साझा करने को कहें।',
      phonePrefix: 'फोन:',
      activeAlertsTitle: 'सक्रिय अलर्ट',
      defaultRelationship: 'बेटी / बेटा',
      removeCaregiverAria: 'देखभालकर्ता हटाएं',
    },
    sos: {
      subtitle:
        'अपने जुड़े देखभालकर्ताओं को तुरंत आपातकालीन अलर्ट भेजें और एक-टैप आपातकालीन फोन नंबर का उपयोग करें।',
      dispatchedTitle: 'आपातकालीन SOS भेजा गया',
      dispatchedPrefix: 'अलर्ट दर्ज कर इन्हें भेजा गया:',
      locationLabel: 'वर्तमान स्थान',
      locationPlaceholder: 'घर का पता या कमरा',
      useGpsBtn: 'GPS उपयोग करें',
      notesLabel: 'आपातकालीन नोट',
      notesPlaceholder: 'बताएं कि किस मदद की जरूरत है',
      activateBtn: 'आपातकालीन SOS सक्रिय करें',
      confirmPrompt: 'क्या आप अपने देखभालकर्ताओं को आपातकालीन SOS अलर्ट भेजना चाहते हैं?',
      confirmBtn: 'हाँ, अभी SOS भेजें',
      quickContactsTitle: 'त्वरित आपातकालीन संपर्क',
      callPrefix: 'कॉल करें:',
      emergencyContactFallback: 'आपातकालीन संपर्क',
      noEmergencyPhone: 'अभी कोई आपातकालीन फोन नंबर सहेजा नहीं गया। सेटिंग्स में जोड़ें।',
      dialServicesBtn: 'स्थानीय आपातकालीन सेवाओं को कॉल करें (112 / 911)',
      historyTitle: 'SOS अलर्ट इतिहास',
      noHistory: 'कोई आपातकालीन SOS अलर्ट नहीं भेजा गया।',
      triggeredPrefix: 'भेजा गया',
      markResolvedBtn: 'हल चिह्नित करें',
      resolvedLabel: 'हल हो गया',
      defaultLocation: 'घर',
      defaultNotes: 'तुरंत सहायता चाहिए',
      emergencyRecordCreated: 'आपातकालीन रिकॉर्ड बन गया',
      geoUnsupported: 'इस ब्राउज़र में लोकेशन सुविधा उपलब्ध नहीं है।',
      geoFailed: 'GPS लोकेशन नहीं मिल सकी। कृपया अपना पता या कमरा लिखें।',
      callingPrefix: 'आपातकालीन नंबर पर कॉल हो रहा है:',
      callNowBtn: 'अभी कॉल करें',
      callFallbackNotice:
        'यदि आपका डिवाइस अपने आप फोन डायलर नहीं खोलता है, तो नीचे अभी कॉल करें बटन दबाएं।',
      emergencyPhoneInputLabel: 'SOS दबाने पर कॉल करने के लिए आपातकालीन नंबर',
      savePhoneBtn: 'नंबर सहेजें',
      phoneSavedMsg: 'आपातकालीन फोन नंबर सहेजा गया।',
      dashboardNote: 'डैशबोर्ड से आपातकालीन SOS सक्रिय किया गया',
    },
    settings: {
      subtitle: 'अपनी प्रोफ़ाइल, आपातकालीन संपर्क, भाषा, थीम और सुलभता प्राथमिकताएं बदलें।',
      savedSuccess: 'प्रोफ़ाइल और प्राथमिकताएं सहेजी गईं।',
      pwChangedSuccess: 'पासवर्ड सफलतापूर्वक बदला गया।',
      profileTitle: 'रोगी प्रोफ़ाइल जानकारी',
      fullNameLabel: 'पूरा नाम *',
      emailLabel: 'ईमेल पता',
      ageLabel: 'आयु',
      genderLabel: 'लिंग (वैकल्पिक)',
      emergencyContactLabel: 'आपातकालीन संपर्क नाम',
      emergencyPhoneLabel: 'आपातकालीन फोन',
      languageLabel: 'पसंदीदा भाषा',
      timezoneLabel: 'समय क्षेत्र',
      healthInfoLabel: 'स्वास्थ्य समस्याएं, एलर्जी और डॉक्टर नोट्स (वैकल्पिक)',
      healthInfoPlaceholder: 'एलर्जी, ब्लड ग्रुप, पुरानी समस्याएं, मुख्य डॉक्टर...',
      displayTitle: 'डिस्प्ले और बुजुर्ग सुलभता',
      colorThemeLabel: 'रंग थीम',
      largeTextDesc: 'सभी स्क्रीन पर पढ़ने का आकार बढ़ाता है',
      soundChimeLabel: 'रिमाइंडर अलार्म ध्वनि',
      soundChimeDesc: 'दवा का समय होने पर अलार्म ध्वनि बजाएं',
      testAlarmBtn: 'अलार्म ध्वनि जांचें',
      passwordTitle: 'खाता पासवर्ड',
      currentPwLabel: 'वर्तमान पासवर्ड',
      newPwLabel: 'नया पासवर्ड (6+ अक्षर)',
      updatePwBtn: 'पासवर्ड अपडेट करें',
      updatingPwBtn: 'अपडेट हो रहा है...',
      langEn: 'अंग्रेज़ी (English)',
      langTe: 'तेलुगु (తెలుగు)',
      langHi: 'हिन्दी',
    },
  },
};

export function translateInstruction(val: string | null, lang: LanguageCode): string {
  if (!val) return '';
  const t = TRANSLATIONS[lang].common;
  const normalized = val.trim().toLowerCase();
  if (normalized === 'before food') return t.beforeFood;
  if (normalized === 'after food') return t.afterFood;
  if (normalized === 'with food') return t.withFood;
  if (normalized === 'empty stomach') return t.emptyStomach;
  if (normalized === 'before sleep') return t.beforeSleep;
  return val;
}

export function translateUnit(unit: string, lang: LanguageCode): string {
  const units = TRANSLATIONS[lang].units as Record<string, string>;
  return units[unit] ?? unit;
}

export function translateMood(mood: string | null, lang: LanguageCode): string {
  const a = TRANSLATIONS[lang].analytics;
  if (!mood) return a.loggedFallback;
  const normalized = mood.trim().toLowerCase();
  if (normalized === 'feeling good') return a.moodGood;
  if (normalized === 'normal') return a.moodNormal;
  if (normalized === 'tired') return a.moodTired;
  if (normalized === 'dizzy or unwell') return a.moodUnwell;
  return mood;
}

export function translateGender(gender: string | null, lang: LanguageCode): string {
  if (!gender) return '';
  const a = TRANSLATIONS[lang].auth;
  const normalized = gender.trim().toLowerCase();
  if (normalized === 'female') return a.genderFemale;
  if (normalized === 'male') return a.genderMale;
  if (normalized === 'other') return a.genderOther;
  return gender;
}

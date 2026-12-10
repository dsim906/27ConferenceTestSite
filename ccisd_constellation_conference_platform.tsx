import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cloud,
  Compass,
  Copy,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  HelpCircle,
  Home,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  MessageSquare,
  Mic,
  Palette,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Send,
  Shield,
  Sliders,
  Sparkles,
  Star,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  Wifi,
  X
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

// ============================================================================
// FIREBASE CLOUD INITIALIZATION (OPTIONAL CONFIG BRIDGE & AUTH)
// ============================================================================

const firebaseConfig =
  typeof __firebase_config !== 'undefined' && __firebase_config
    ? JSON.parse(__firebase_config)
    : null;
const firebaseApp = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'ccisd-constellation-2026';

const SHEET_URL_STORAGE_KEY = 'ccisd_google_sheets_webapp_url_v1';

// ============================================================================
// CONSTANTS & DEFAULT CCISD CONFERENCE DATA (14-TAB WORKBOOK SCHEMA)
// ============================================================================

const CCISD_DISTRICTS = [
  'Adams Township School District',
  'Arvon Township School District',
  'Baraga Area Schools',
  'Calumet-Laurium-Keweenaw (CLK) Schools',
  'Chassell Township Schools',
  'Copper Country ISD',
  'Dollar Bay-Tamarack City Area Schools',
  'Elm River Township School District',
  'Grant Township School District',
  'Hancock Public Schools',
  'Houghton-Portage Township Schools',
  "L'Anse Area Schools",
  'Lake Linden-Hubbell Schools',
  'Stanton Township Public Schools',
  'Other / Community Partner'
];

const WORKBOOK_TAB_SPECS = [
  { name: 'Branding_Settings', key: 'branding', desc: 'Visual theme colors, copy, capacity & Drive image URLs' },
  { name: 'Tracks', key: 'tracks', desc: 'Editable conference learning tracks' },
  { name: 'Speakers', key: 'speakers', desc: 'Dedicated presenter bios, roles & districts' },
  { name: 'Sessions', key: 'sessions', desc: 'Master agenda, linked speakers & 6-char codes' },
  { name: 'Rooms', key: 'rooms', desc: 'Breakout room wings, capacities & AV/ADA notes' },
  { name: 'People_Users', key: 'users', desc: 'Google-authenticated attendees & CCISD admins' },
  { name: 'Schedules_RSVPs', key: 'rsvps', desc: 'Personal attendee schedules & admin assignments' },
  { name: 'CheckIns', key: 'checkins', desc: 'Timestamped SCECH session attendance log' },
  { name: 'Announcements', key: 'announcements', desc: 'Urgent top-banner alerts & broadcasts' },
  { name: 'Event_Guide', key: 'eventGuide', desc: 'Wi-Fi credentials, lunch, parking & SCECH guide' },
  { name: 'Form_Fields', key: 'formFields', desc: 'Dynamic & conditional registration fields' },
  { name: 'Session_QA', key: 'questions', desc: 'Live attendee questions & presenter answers' },
  { name: 'Live_Polls', key: 'polls', desc: 'Live session polls & atomic vote tallies' },
  { name: 'Feedback_Surveys', key: 'surveys', desc: 'Post-session 1–5 star evaluations' }
];

const DEFAULT_SPEAKERS = [
  {
    id: 'spk-1',
    name: 'Dr. Carla Kangas',
    titleRole: 'Superintendent & Regional Instructional Lead',
    organization: 'Copper Country ISD',
    bio: 'Regional instructional leader supporting K-12 innovation across Houghton, Keweenaw, and Baraga counties.',
    email: 'ckangas@ccisd.net'
  },
  {
    id: 'spk-2',
    name: 'Marcus Niemela, Ed.S.',
    titleRole: 'Instructional Technology Coordinator',
    organization: 'Copper Country ISD',
    bio: 'Instructional Technology Coordinator specializing in accessible classroom workflows and AI literacy.',
    email: 'mniemela@ccisd.net'
  },
  {
    id: 'spk-3',
    name: 'Elena Maki, LMSW & Sarah Heikkinen, M.Ed.',
    titleRole: 'MTSS Regional Coaching Team',
    organization: 'Copper Country ISD',
    bio: 'CCISD Multi-Tiered System of Supports coaching team partnering with small and rural school buildings.',
    email: 'emaki@ccisd.net'
  },
  {
    id: 'spk-4',
    name: 'David Koski',
    titleRole: 'Place-Based STEM Specialist',
    organization: 'Great Lakes Stewardship Partners',
    bio: 'Curriculum specialist connecting Upper Peninsula natural resources and Lake Superior watersheds with NGSS standards.',
    email: 'dkoski@ccisd.net'
  },
  {
    id: 'spk-5',
    name: 'Jenna Loukus',
    titleRole: 'Early Literacy & Reading Specialist',
    organization: 'Copper Country ISD',
    bio: 'Early literacy coach serving K-5 elementary educators across CCISD constituent school districts.',
    email: 'jloukus@ccisd.net'
  },
  {
    id: 'spk-6',
    name: 'Brett Halonen, LPC',
    titleRole: 'School Mental Health Coordinator',
    organization: 'Copper Country ISD',
    bio: 'School mental health coordinator and youth resilience trainer supporting trauma-informed classrooms.',
    email: 'bhalonen@ccisd.net'
  }
];

const DEFAULT_BRANDING = {
  title: 'A CONSTELLATION OF LEARNING',
  subtitle: 'CCISD AREA WIDE INSERVICE',
  dateDisplay: 'February 12, 2026',
  venueName: 'Copper Country ISD Regional Learning Center • Hancock, MI',
  heroDescription:
    'Connecting educators, support staff, and leaders across Houghton, Keweenaw, and Baraga counties for a full day of collaborative professional learning.',
  primaryBg: '#0a142f',
  auroraTeal: '#5eead4',
  auroraViolet: '#7c3aed',
  accentGold: '#facc15',
  colorMode: 'dark', // 'dark' | 'light'
  overallCapacity: 400,
  logoDataUrl: '',
  logoShape: 'natural', // 'natural' | 'circle'
  logoLightBg: false,
  headerFeatureDataUrl: '',
  heroBannerDataUrl: '',
  showAnnouncements: true,
  showAgendaPreview: true,
  showFloorPlanPublic: true,
  showEventGuidePublic: true
};

const DEFAULT_TRACKS = [
  'Keynote & General',
  'Instructional Technology & AI',
  'Special Education & MTSS',
  'STEM & Place-Based Learning',
  'Early Literacy & Elementary',
  'Student Wellness & Leadership'
];

const DEFAULT_FORM_FIELDS = [
  {
    id: 'jobRole',
    label: 'Educator / Staff Role',
    type: 'select',
    required: true,
    options: [
      'Certified Teacher',
      'Paraprofessional / Support Staff',
      'Special Education / Ancillary Staff',
      'Counselor / Social Worker',
      'Building / District Administrator',
      'Technology / Media Specialist'
    ],
    conditionalOnField: '',
    conditionalValue: ''
  },
  {
    id: 'picNumber',
    label: 'MOECS PIC Number (For SCECH Credit Tracking)',
    type: 'text',
    required: false,
    options: [],
    conditionalOnField: 'jobRole',
    conditionalValue: 'Certified Teacher'
  },
  {
    id: 'dietary',
    label: 'Dietary Restrictions for Lunch',
    type: 'select',
    required: false,
    options: ['None', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Food Allergy (Specify Below)'],
    conditionalOnField: '',
    conditionalValue: ''
  },
  {
    id: 'allergyNotes',
    label: 'Please Describe Food Allergy',
    type: 'text',
    required: true,
    options: [],
    conditionalOnField: 'dietary',
    conditionalValue: 'Food Allergy (Specify Below)'
  }
];

const DEFAULT_SESSIONS = [
  {
    id: 'ses-1',
    title: 'Opening Keynote: Navigating Our Constellation of Learning',
    speakerIds: 'spk-1',
    speaker: 'Dr. Carla Kangas & CCISD Leadership Team',
    speakerBio: '',
    timeSlot: '08:30 AM - 09:45 AM',
    room: 'Main Auditorium',
    track: 'Keynote & General',
    capacity: 350,
    code: 'NORTH1',
    resourcesUrl: 'https://ccisd.example.org/keynote-slides',
    description:
      'Kick off our regional inservice celebrating cross-district collaboration, student-centered growth, and shared goals across Copper Country schools.'
  },
  {
    id: 'ses-2',
    title: 'Practical AI & Assistive Tools in the Upper Peninsula Classroom',
    speakerIds: 'spk-2',
    speaker: 'Marcus Niemela, Ed.S.',
    speakerBio: '',
    timeSlot: '10:00 AM - 11:15 AM',
    room: 'Room 104 (Keweenaw Lab)',
    track: 'Instructional Technology & AI',
    capacity: 35,
    code: 'AURORA',
    resourcesUrl: 'https://ccisd.example.org/ai-toolkit',
    description:
      'Hands-on exploration of responsible AI lesson planning, differentiation scaffolds, and accessibility supports for diverse learners.'
  },
  {
    id: 'ses-3',
    title: 'Strengthening Tier 2 MTSS Interventions Across Small Districts',
    speakerIds: 'spk-3',
    speaker: 'Elena Maki, LMSW & Sarah Heikkinen, M.Ed.',
    speakerBio: '',
    timeSlot: '10:00 AM - 11:15 AM',
    room: 'Room 201 (Portage Suite)',
    track: 'Special Education & MTSS',
    capacity: 45,
    code: 'MTSS26',
    resourcesUrl: 'https://ccisd.example.org/mtss-playbook',
    description:
      'Data-driven protocols and collaborative schedules that make behavioral and academic Tier 2 supports sustainable.'
  },
  {
    id: 'ses-4',
    title: 'Lake Superior Watershed & Place-Based STEM Inquiry',
    speakerIds: 'spk-4',
    speaker: 'David Koski & Great Lakes Stewardship Partners',
    speakerBio: '',
    timeSlot: '01:00 PM - 02:15 PM',
    room: 'Room 108 (Superior Commons)',
    track: 'STEM & Place-Based Learning',
    capacity: 40,
    code: 'STEMUP',
    resourcesUrl: 'https://ccisd.example.org/watershed-stem',
    description:
      'Ready-to-teach field investigations, local data sets, and community partnerships tailored for grades 4-12.'
  },
  {
    id: 'ses-5',
    title: 'Structured Literacy & High-Impact Small Group Routines (K-5)',
    speakerIds: 'spk-5',
    speaker: 'Jenna Loukus, Reading Specialist',
    speakerBio: '',
    timeSlot: '01:00 PM - 02:15 PM',
    room: 'Room 204 (Quincy Room)',
    track: 'Early Literacy & Elementary',
    capacity: 40,
    code: 'READUP',
    resourcesUrl: 'https://ccisd.example.org/literacy-routines',
    description:
      'Walk away with decodable routines, phonemic awareness warmups, and flexible grouping templates.'
  },
  {
    id: 'ses-6',
    title: 'Trauma-Informed De-Escalation & Educator Wellness',
    speakerIds: 'spk-6',
    speaker: 'Brett Halonen, LPC',
    speakerBio: '',
    timeSlot: '02:30 PM - 03:45 PM',
    room: 'Main Auditorium',
    track: 'Student Wellness & Leadership',
    capacity: 150,
    code: 'CALM99',
    resourcesUrl: 'https://ccisd.example.org/wellness-guide',
    description:
      'Practical co-regulation strategies for classrooms alongside sustainable boundary-setting habits for school staff.'
  }
];

const PRIMARY_ADMIN_EMAIL = 'dsim@copperisd.org';
const PRIMARY_ADMIN_NAME = 'David Sim';

const DEFAULT_USERS = [
  {
    id: 'usr-admin-1',
    name: PRIMARY_ADMIN_NAME,
    email: PRIMARY_ADMIN_EMAIL,
    role: 'admin',
    district: 'Copper Country ISD',
    authProvider: 'google.com',
    googleUid: 'google-copperisd-dsim-1',
    photoURL: '',
    googleVerified: true,
    status: 'confirmed',
    registeredAt: '2026-01-10T09:00:00.000Z',
    customResponses: { jobRole: 'Building / District Administrator', dietary: 'None' }
  },
  {
    id: 'usr-att-1',
    name: 'Laura Kemppainen',
    email: 'lkemppainen@hancock.k12.mi.us',
    role: 'attendee',
    district: 'Hancock Public Schools',
    authProvider: 'google.com',
    googleUid: 'google-hancock-lk-1',
    photoURL: '',
    googleVerified: true,
    status: 'confirmed',
    registeredAt: '2026-01-15T13:20:00.000Z',
    customResponses: {
      jobRole: 'Certified Teacher',
      picNumber: '482910',
      dietary: 'Vegetarian'
    }
  },
  {
    id: 'usr-att-2',
    name: 'Nathan Eskola',
    email: 'neskola@hpts.us',
    role: 'attendee',
    district: 'Houghton-Portage Township Schools',
    authProvider: 'google.com',
    googleUid: 'google-hpts-ne-2',
    photoURL: '',
    googleVerified: true,
    status: 'confirmed',
    registeredAt: '2026-01-16T10:05:00.000Z',
    customResponses: {
      jobRole: 'Certified Teacher',
      picNumber: '519204',
      dietary: 'None'
    }
  },
  {
    id: 'usr-att-3',
    name: 'Megan Ojala',
    email: 'mojala@clkschools.org',
    role: 'attendee',
    district: 'Calumet-Laurium-Keweenaw (CLK) Schools',
    authProvider: 'google.com',
    googleUid: 'google-clk-mo-3',
    photoURL: '',
    googleVerified: true,
    status: 'confirmed',
    registeredAt: '2026-01-18T15:42:00.000Z',
    customResponses: {
      jobRole: 'Special Education / Ancillary Staff',
      dietary: 'Gluten-Free'
    }
  },
  {
    id: 'usr-att-4',
    name: 'Trevor Seppanen',
    email: 'tseppanen@baragaschools.org',
    role: 'attendee',
    district: 'Baraga Area Schools',
    authProvider: 'google.com',
    googleUid: 'google-baraga-ts-4',
    photoURL: '',
    googleVerified: true,
    status: 'confirmed',
    registeredAt: '2026-01-20T08:30:00.000Z',
    customResponses: {
      jobRole: 'Technology / Media Specialist',
      dietary: 'None'
    }
  }
];

const DEFAULT_RSVPS = [
  { userId: 'usr-att-1', sessionId: 'ses-1', status: 'confirmed' },
  { userId: 'usr-att-1', sessionId: 'ses-2', status: 'confirmed' },
  { userId: 'usr-att-1', sessionId: 'ses-5', status: 'confirmed' },
  { userId: 'usr-att-2', sessionId: 'ses-1', status: 'confirmed' },
  { userId: 'usr-att-2', sessionId: 'ses-4', status: 'confirmed' },
  { userId: 'usr-att-3', sessionId: 'ses-1', status: 'confirmed' },
  { userId: 'usr-att-3', sessionId: 'ses-3', status: 'confirmed' },
  { userId: 'usr-att-4', sessionId: 'ses-2', status: 'confirmed' }
];

const DEFAULT_CHECKINS = [
  {
    id: 'chk-101',
    userId: 'usr-att-1',
    sessionId: 'ses-1',
    timestamp: '2026-02-12T08:26:00.000Z',
    method: 'Typed Session Code'
  },
  {
    id: 'chk-102',
    userId: 'usr-att-2',
    sessionId: 'ses-1',
    timestamp: '2026-02-12T08:28:00.000Z',
    method: 'Typed Session Code'
  },
  {
    id: 'chk-103',
    userId: 'usr-att-3',
    sessionId: 'ses-1',
    timestamp: '2026-02-12T08:31:00.000Z',
    method: 'Admin Backend Check-In'
  }
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'Welcome to A Constellation of Learning!',
    message:
      'Morning hospitality and coffee are open in the Commons from 7:45 AM – 8:25 AM. Remember to type each session’s 6-character code to log SCECH attendance.',
    audience: 'All Attendees',
    urgent: true,
    createdAt: '2026-02-12T07:40:00.000Z'
  },
  {
    id: 'ann-2',
    title: 'SCECH Attendance Verification Reminder',
    message:
      'Your 6-character session check-in code will be displayed on the projector slide at the end of every breakout session.',
    audience: 'Certified Teachers',
    urgent: false,
    createdAt: '2026-02-12T08:00:00.000Z'
  }
];

const DEFAULT_FLOOR_ROOMS = [
  {
    id: 'rm-1',
    name: 'Main Auditorium',
    wing: 'North Wing • Level 1',
    capacity: 350,
    x: 28,
    y: 38,
    notes: 'Wheelchair accessible, hearing loop enabled, dual projection screens.'
  },
  {
    id: 'rm-2',
    name: 'Room 104 (Keweenaw Lab)',
    wing: 'East Technology Corridor • Level 1',
    capacity: 35,
    x: 68,
    y: 30,
    notes: 'Power outlets at every table; bring a charged laptop or Chromebook.'
  },
  {
    id: 'rm-3',
    name: 'Room 108 (Superior Commons)',
    wing: 'South Wing • Level 1',
    capacity: 40,
    x: 64,
    y: 68,
    notes: 'Lab tables for hands-on STEM materials.'
  },
  {
    id: 'rm-4',
    name: 'Room 201 (Portage Suite)',
    wing: 'West Wing • Level 2',
    capacity: 45,
    x: 25,
    y: 72,
    notes: 'Accessible via central elevator near the welcome desk.'
  },
  {
    id: 'rm-5',
    name: 'Room 204 (Quincy Room)',
    wing: 'East Wing • Level 2',
    capacity: 40,
    x: 48,
    y: 55,
    notes: 'Round discussion tables for small-group collaboration.'
  }
];

const DEFAULT_EVENT_GUIDE = {
  wifiNetwork: 'CCISD-Inservice-Guest',
  wifiPassword: 'Constellation2026',
  parkingInfo:
    'Free parking is available in the North and West CCISD lots, with overflow shuttles running every 10 minutes from the Hancock High School lot.',
  lunchInfo:
    'Complimentary buffet lunch is served from 11:30 AM – 12:45 PM in the Commons Cafeteria. Vegetarian, vegan, and gluten-free stations are clearly labeled.',
  scechInstructions:
    'Sign in to your Attendee Portal and enter the 6-character session code announced in each room, then submit your brief session feedback rating.',
  helpDeskContact: 'Stop by the Welcome Desk in the Main Lobby or email inservice@ccisd.net.'
};

const DEFAULT_ENGAGEMENT = {
  questions: [
    {
      id: 'q-1',
      sessionId: 'ses-2',
      authorName: 'Laura Kemppainen',
      authorEmail: 'lkemppainen@hancock.k12.mi.us',
      text: 'Are these AI differentiation prompts compliant with district student data privacy guidelines?',
      answer: 'Yes—none of the templates use personally identifiable student information (PII).',
      upvotes: 6,
      createdAt: '2026-02-12T10:18:00.000Z'
    }
  ],
  polls: [
    {
      id: 'poll-1',
      sessionId: 'ses-1',
      question: 'Which collaborative focus area will have the biggest impact in your building this spring?',
      options: [
        { id: 'opt-1', text: 'Tier 2 MTSS & Student Support', votes: 18 },
        { id: 'opt-2', text: 'Instructional Technology & AI Literacy', votes: 14 },
        { id: 'opt-3', text: 'Place-Based & Career Connected Learning', votes: 11 },
        { id: 'opt-4', text: 'Staff & Student Mental Wellness', votes: 16 }
      ],
      votedUserEmails: []
    }
  ],
  surveys: [
    {
      id: 'srv-1',
      sessionId: 'ses-1',
      userId: 'usr-att-1',
      googleEmail: 'lkemppainen@hancock.k12.mi.us',
      attendeeName: 'Laura Kemppainen',
      rating: 5,
      comment: 'Inspiring kickoff with practical connections across our Copper Country districts!',
      createdAt: '2026-02-12T09:46:00.000Z'
    }
  ]
};

// ============================================================================
// READY-TO-DEPLOY GOOGLE APPS SCRIPT BACKEND (Code.gs) FOR 14-TAB WORKBOOK
// ============================================================================

const GOOGLE_APPS_SCRIPT_CODE_GS = [
  '/**',
  ' * CCISD CONSTELLATION CONFERENCE PLATFORM — BI-DIRECTIONAL GOOGLE SHEETS API (Code.gs)',
  ' * Attach directly to your Google Sheet via Extensions > Apps Script.',
  ' * Deploy as Web App: Execute as "Me", Who has access: "Anyone".',
  ' */',
  '',
  'var DRIVE_ASSET_FOLDER_NAME = "CCISD_Constellation_Branding_Assets";',
  '',
  'var TAB_HEADERS = {',
  '  Branding_Settings: ["Setting_Key", "Setting_Value", "Description", "Updated_At"],',
  '  Tracks: ["Track_ID", "Track_Name", "Sort_Order", "Active"],',
  '  Speakers: ["Speaker_ID", "Speaker_Name", "Title_Role", "Organization_District", "Speaker_Bio", "Email"],',
  '  Sessions: ["Session_ID", "Title", "Speaker_IDs", "Speaker_Display_Names", "Speaker_Bio_Override", "Track_Name", "Time_Slot", "Room_Name", "Capacity", "CheckIn_Code_6Char", "Resources_URL", "Description"],',
  '  Rooms: ["Room_ID", "Room_Name", "Building_Wing_Floor", "Capacity", "Accessibility_AV_Notes"],',
  '  People_Users: ["User_ID", "Full_Name", "Google_Email", "Role", "School_District", "Registration_Status", "Google_Verified", "Google_UID", "Photo_URL", "Educator_Role", "MOECS_PIC_Number", "Dietary_Restrictions", "Allergy_Notes", "Custom_Fields_JSON", "Registered_At", "Last_Login_At"],',
  '  Schedules_RSVPs: ["RSVP_ID", "User_ID", "Google_Email", "Attendee_Name", "Session_ID", "Session_Title", "Time_Slot", "Room_Name", "RSVP_Status", "Assigned_By", "Updated_At"],',
  '  CheckIns: ["CheckIn_ID", "Timestamp", "User_ID", "Google_Email", "Attendee_Name", "School_District", "MOECS_PIC_Number", "Session_ID", "Session_Title", "Session_Code_6Char", "Time_Slot", "Room_Name", "Verification_Method"],',
  '  Announcements: ["Announcement_ID", "Title", "Message", "Target_Audience", "Is_Urgent_Banner", "Created_At"],',
  '  Event_Guide: ["Guide_Key", "Guide_Value", "Updated_At"],',
  '  Form_Fields: ["Field_ID", "Field_Label", "Field_Type", "Is_Required", "Dropdown_Options_CSV", "Conditional_Parent_Field_ID", "Conditional_Trigger_Value", "Sort_Order"],',
  '  Session_QA: ["Question_ID", "Session_ID", "Session_Title", "Author_Name", "Author_Email", "Question_Text", "Official_Answer", "Upvotes", "Created_At"],',
  '  Live_Polls: ["Poll_ID", "Session_ID", "Session_Title", "Question_Text", "Options_And_Votes_JSON", "Voted_User_Emails_CSV", "Created_At"],',
  '  Feedback_Surveys: ["Survey_ID", "Session_ID", "Session_Title", "User_ID", "Google_Email", "Attendee_Name", "Star_Rating", "Feedback_Comment", "Submitted_At"]',
  '};',
  '',
  'var ID_PREFIXES = {',
  '  Tracks: "trk",',
  '  Speakers: "spk",',
  '  Sessions: "ses",',
  '  Rooms: "rm",',
  '  People_Users: "usr",',
  '  Schedules_RSVPs: "rsvp",',
  '  CheckIns: "chk",',
  '  Announcements: "ann",',
  '  Form_Fields: "fld",',
  '  Session_QA: "q",',
  '  Live_Polls: "poll",',
  '  Feedback_Surveys: "srv"',
  '};',
  '',
  'function onOpen() {',
  '  SpreadsheetApp.getUi()',
  '    .createMenu("CCISD Conference DB")',
  '    .addItem("1. Initialize / Repair All 14 Tabs", "ensureAllTabsExist")',
  '    .addItem("2. Enable Live Edit Sync Trigger", "installLiveSyncTriggers")',
  '    .addItem("3. Force Bump Website Version", "bumpWorkbookVersion")',
  '    .addToUi();',
  '}',
  '',
  'function onEdit(e) {',
  '  bumpWorkbookVersion();',
  '}',
  '',
  'function onWorkbookChange(e) {',
  '  bumpWorkbookVersion();',
  '}',
  '',
  'function installLiveSyncTriggers() {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var existing = ScriptApp.getProjectTriggers();',
  '  for (var i = 0; i < existing.length; i++) {',
  '    if (existing[i].getHandlerFunction() === "onWorkbookChange") {',
  '      ScriptApp.deleteTrigger(existing[i]);',
  '    }',
  '  }',
  '  ScriptApp.newTrigger("onWorkbookChange").forSpreadsheet(ss).onChange().create();',
  '  bumpWorkbookVersion();',
  '}',
  '',
  'function bumpWorkbookVersion() {',
  '  var ver = String(new Date().getTime());',
  '  PropertiesService.getScriptProperties().setProperty("WORKBOOK_VERSION", ver);',
  '  return ver;',
  '}',
  '',
  'function getWorkbookVersion() {',
  '  var ver = PropertiesService.getScriptProperties().getProperty("WORKBOOK_VERSION");',
  '  if (!ver) ver = bumpWorkbookVersion();',
  '  return ver;',
  '}',
  '',
  'function jsonResponse_(obj) {',
  '  return ContentService.createTextOutput(JSON.stringify(obj))',
  '    .setMimeType(ContentService.MimeType.JSON);',
  '}',
  '',
  'function ensureAllTabsExist() {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var tabNames = Object.keys(TAB_HEADERS);',
  '  for (var i = 0; i < tabNames.length; i++) {',
  '    var name = tabNames[i];',
  '    var headers = TAB_HEADERS[name];',
  '    var sheet = ss.getSheetByName(name);',
  '    if (!sheet) {',
  '      sheet = ss.insertSheet(name);',
  '    }',
  '    if (sheet.getLastRow() === 0) {',
  '      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);',
  '      sheet.setFrozenRows(1);',
  '      sheet.getRange(1, 1, 1, headers.length)',
  '        .setFontWeight("bold")',
  '        .setBackground("#0a142f")',
  '        .setFontColor("#fde047");',
  '    }',
  '  }',
  '  return bumpWorkbookVersion();',
  '}',
  '',
  'function doGet(e) {',
  '  try {',
  '    var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : "readAll";',
  '    if (action === "version") {',
  '      return jsonResponse_({ ok: true, version: getWorkbookVersion() });',
  '    }',
  '    ensureAllTabsExist();',
  '    var data = readEntireWorkbook_();',
  '    return jsonResponse_({ ok: true, version: getWorkbookVersion(), tabs: data });',
  '  } catch (err) {',
  '    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });',
  '  }',
  '}',
  '',
  'function doPost(e) {',
  '  var lock = LockService.getDocumentLock();',
  '  try {',
  '    lock.waitLock(25000);',
  '    ensureAllTabsExist();',
  '    var body = (e && e.postData && e.postData.contents) ? JSON.parse(e.postData.contents) : {};',
  '    var action = body.action || "";',
  '    var result = {};',
  '',
  '    if (action === "initializeWorkbook") {',
  '      result = seedWorkbookIfEmpty_(body.seedTabs || {}, Boolean(body.forceOverwrite));',
  '    } else if (action === "upsertRow") {',
  '      result = upsertRowByKey_(body.tab, body.keyColumn, body.rowObj, body.secondaryEmailMatch);',
  '    } else if (action === "deleteRow") {',
  '      result = deleteRowsMatching_(body.tab, body.match);',
  '    } else if (action === "upsertKeyValues") {',
  '      result = upsertKeyValuePairs_(body.tab, body.keyColumn, body.valueColumn, body.entries);',
  '    } else if (action === "renameTrack") {',
  '      result = renameTrackCascade_(body.oldName, body.newName);',
  '    } else if (action === "deleteTrack") {',
  '      result = deleteTrackCascade_(body.trackName, body.fallbackTrack);',
  '    } else if (action === "uploadDriveImage") {',
  '      result = uploadImageToDriveAndSaveSetting_(body.settingKey, body.fileName, body.dataUrl);',
  '    } else if (action === "upvoteQuestion") {',
  '      result = incrementQuestionUpvote_(body.questionId);',
  '    } else if (action === "votePoll") {',
  '      result = recordPollVoteLocked_(body.pollId, body.optionId, body.voterEmail);',
  '    } else {',
  '      throw new Error("Unsupported action: " + action);',
  '    }',
  '',
  '    var newVer = bumpWorkbookVersion();',
  '    return jsonResponse_({ ok: true, version: newVer, result: result });',
  '  } catch (err) {',
  '    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });',
  '  } finally {',
  '    try { lock.releaseLock(); } catch (_) {}',
  '  }',
  '}',
  '',
  'function readEntireWorkbook_() {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var out = {};',
  '  var tabNames = Object.keys(TAB_HEADERS);',
  '  for (var t = 0; t < tabNames.length; t++) {',
  '    var tabName = tabNames[t];',
  '    var sheet = ss.getSheetByName(tabName);',
  '    if (!sheet || sheet.getLastRow() < 2) {',
  '      out[tabName] = [];',
  '      continue;',
  '    }',
  '    var values = sheet.getDataRange().getValues();',
  '    var headers = values[0].map(function(h) { return String(h).trim(); });',
  '    var prefix = ID_PREFIXES[tabName] || "";',
  '    var rows = [];',
  '    for (var r = 1; r < values.length; r++) {',
  '      var rowArr = values[r];',
  '      var hasContent = false;',
  '      for (var c = 0; c < rowArr.length; c++) {',
  '        if (String(rowArr[c] === null || rowArr[c] === undefined ? "" : rowArr[c]).trim() !== "") {',
  '          hasContent = true;',
  '          break;',
  '        }',
  '      }',
  '      if (!hasContent) continue;',
  '      if (prefix && String(rowArr[0] || "").trim() === "") {',
  '        var generatedId = prefix + "-" + new Date().getTime() + "-" + r;',
  '        rowArr[0] = generatedId;',
  '        sheet.getRange(r + 1, 1).setValue(generatedId);',
  '      }',
  '      var obj = {};',
  '      for (var h = 0; h < headers.length; h++) {',
  '        var key = headers[h];',
  '        if (!key) continue;',
  '        var cellVal = rowArr[h];',
  '        if (cellVal instanceof Date) {',
  '          obj[key] = cellVal.toISOString();',
  '        } else {',
  '          obj[key] = cellVal;',
  '        }',
  '      }',
  '      rows.push(obj);',
  '    }',
  '    out[tabName] = rows;',
  '  }',
  '  return out;',
  '}',
  '',
  'function upsertRowByKey_(tabName, keyCol, rowObj, secondaryEmailMatch) {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var sheet = ss.getSheetByName(tabName);',
  '  var headers = TAB_HEADERS[tabName];',
  '  if (!sheet || !headers) throw new Error("Unknown tab: " + tabName);',
  '  var lastRow = sheet.getLastRow();',
  '  var values = lastRow > 0 ? sheet.getRange(1, 1, lastRow, headers.length).getValues() : [headers];',
  '  var keyIdx = headers.indexOf(keyCol);',
  '  var emailIdx = headers.indexOf("Google_Email");',
  '  var targetKey = String(rowObj[keyCol] || "").trim();',
  '  var targetEmail = String(rowObj.Google_Email || "").trim().toLowerCase();',
  '  var foundRowIndex = -1;',
  '',
  '  for (var r = 1; r < values.length; r++) {',
  '    if (keyIdx >= 0 && targetKey && String(values[r][keyIdx]).trim() === targetKey) {',
  '      foundRowIndex = r + 1;',
  '      break;',
  '    }',
  '    if (secondaryEmailMatch && emailIdx >= 0 && targetEmail && String(values[r][emailIdx]).trim().toLowerCase() === targetEmail) {',
  '      foundRowIndex = r + 1;',
  '      if (keyIdx >= 0 && String(values[r][keyIdx]).trim()) {',
  '        rowObj[keyCol] = String(values[r][keyIdx]).trim();',
  '      }',
  '      break;',
  '    }',
  '  }',
  '',
  '  var outRow = headers.map(function(col) {',
  '    var val = rowObj[col];',
  '    return (val === undefined || val === null) ? "" : val;',
  '  });',
  '',
  '  if (foundRowIndex > 1) {',
  '    sheet.getRange(foundRowIndex, 1, 1, headers.length).setValues([outRow]);',
  '    return { updatedRow: foundRowIndex };',
  '  } else {',
  '    sheet.appendRow(outRow);',
  '    return { appended: true };',
  '  }',
  '}',
  '',
  'function deleteRowsMatching_(tabName, matchObj) {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var sheet = ss.getSheetByName(tabName);',
  '  var headers = TAB_HEADERS[tabName];',
  '  if (!sheet || sheet.getLastRow() < 2) return { deleted: 0 };',
  '  var values = sheet.getRange(1, 1, sheet.getLastRow(), headers.length).getValues();',
  '  var keys = Object.keys(matchObj || {});',
  '  var deleted = 0;',
  '  for (var r = values.length - 1; r >= 1; r--) {',
  '    var allMatch = keys.length > 0;',
  '    for (var k = 0; k < keys.length; k++) {',
  '      var colName = keys[k];',
  '      var idx = headers.indexOf(colName);',
  '      if (idx < 0) { allMatch = false; break; }',
  '      var cellStr = String(values[r][idx] || "").trim().toLowerCase();',
  '      var wantStr = String(matchObj[colName] || "").trim().toLowerCase();',
  '      if (cellStr !== wantStr) { allMatch = false; break; }',
  '    }',
  '    if (allMatch) {',
  '      sheet.deleteRow(r + 1);',
  '      deleted++;',
  '    }',
  '  }',
  '  return { deleted: deleted };',
  '}',
  '',
  'function upsertKeyValuePairs_(tabName, keyCol, valCol, entries) {',
  '  var nowIso = new Date().toISOString();',
  '  for (var i = 0; i < entries.length; i++) {',
  '    var rowObj = {};',
  '    rowObj[keyCol] = entries[i].key;',
  '    rowObj[valCol] = entries[i].value;',
  '    if (entries[i].description !== undefined) rowObj.Description = entries[i].description;',
  '    rowObj.Updated_At = nowIso;',
  '    upsertRowByKey_(tabName, keyCol, rowObj, false);',
  '  }',
  '  return { count: entries.length };',
  '}',
  '',
  'function renameTrackCascade_(oldName, newName) {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var trkSheet = ss.getSheetByName("Tracks");',
  '  if (trkSheet && trkSheet.getLastRow() >= 2) {',
  '    var trkVals = trkSheet.getRange(2, 1, trkSheet.getLastRow() - 1, 4).getValues();',
  '    for (var i = 0; i < trkVals.length; i++) {',
  '      if (String(trkVals[i][1]).trim().toLowerCase() === String(oldName).trim().toLowerCase()) {',
  '        trkSheet.getRange(i + 2, 2).setValue(newName);',
  '      }',
  '    }',
  '  }',
  '  var sesSheet = ss.getSheetByName("Sessions");',
  '  if (sesSheet && sesSheet.getLastRow() >= 2) {',
  '    var sesVals = sesSheet.getRange(2, 6, sesSheet.getLastRow() - 1, 1).getValues();',
  '    for (var j = 0; j < sesVals.length; j++) {',
  '      if (String(sesVals[j][0]).trim().toLowerCase() === String(oldName).trim().toLowerCase()) {',
  '        sesSheet.getRange(j + 2, 6).setValue(newName);',
  '      }',
  '    }',
  '  }',
  '  return { renamed: true };',
  '}',
  '',
  'function deleteTrackCascade_(trackName, fallbackTrack) {',
  '  deleteRowsMatching_("Tracks", { Track_Name: trackName });',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var sesSheet = ss.getSheetByName("Sessions");',
  '  if (sesSheet && sesSheet.getLastRow() >= 2) {',
  '    var sesVals = sesSheet.getRange(2, 6, sesSheet.getLastRow() - 1, 1).getValues();',
  '    for (var j = 0; j < sesVals.length; j++) {',
  '      if (String(sesVals[j][0]).trim().toLowerCase() === String(trackName).trim().toLowerCase()) {',
  '        sesSheet.getRange(j + 2, 6).setValue(fallbackTrack || "General");',
  '      }',
  '    }',
  '  }',
  '  return { deleted: true };',
  '}',
  '',
  'function uploadImageToDriveAndSaveSetting_(settingKey, fileName, dataUrl) {',
  '  var parts = String(dataUrl || "").split(",");',
  '  if (parts.length < 2) throw new Error("Invalid Base64 image data.");',
  '  var meta = parts[0];',
  '  var base64Data = parts[1];',
  '  var mimeMatch = meta.match(/data:([^;]+);base64/);',
  '  var mimeType = mimeMatch ? mimeMatch[1] : "image/png";',
  '  var folders = DriveApp.getFoldersByName(DRIVE_ASSET_FOLDER_NAME);',
  '  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(DRIVE_ASSET_FOLDER_NAME);',
  '  var blob = Utilities.newBlob(Utilities.base64Decode(base64Data), mimeType, fileName || (settingKey + "-" + new Date().getTime()));',
  '  var file = folder.createFile(blob);',
  '  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);',
  '  var shareUrl = "https://drive.google.com/thumbnail?id=" + file.getId() + "&sz=w1600";',
  '  upsertKeyValuePairs_("Branding_Settings", "Setting_Key", "Setting_Value", [',
  '    { key: settingKey, value: shareUrl, description: "Uploaded via CCISD Branding Studio (Google Drive)" }',
  '  ]);',
  '  return { url: shareUrl, fileId: file.getId() };',
  '}',
  '',
  'function incrementQuestionUpvote_(questionId) {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var sheet = ss.getSheetByName("Session_QA");',
  '  if (!sheet || sheet.getLastRow() < 2) return { ok: false };',
  '  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 8).getValues();',
  '  for (var i = 0; i < vals.length; i++) {',
  '    if (String(vals[i][0]).trim() === String(questionId).trim()) {',
  '      var nextCount = (Number(vals[i][7]) || 0) + 1;',
  '      sheet.getRange(i + 2, 8).setValue(nextCount);',
  '      return { upvotes: nextCount };',
  '    }',
  '  }',
  '  return { ok: false };',
  '}',
  '',
  'function recordPollVoteLocked_(pollId, optionId, voterEmail) {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var sheet = ss.getSheetByName("Live_Polls");',
  '  if (!sheet || sheet.getLastRow() < 2) return { ok: false };',
  '  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getValues();',
  '  for (var i = 0; i < vals.length; i++) {',
  '    if (String(vals[i][0]).trim() === String(pollId).trim()) {',
  '      var opts = [];',
  '      try { opts = JSON.parse(String(vals[i][4] || "[]")); } catch (_) { opts = []; }',
  '      var votersCsv = String(vals[i][5] || "");',
  '      var voters = votersCsv ? votersCsv.split(",").map(function(s){ return s.trim().toLowerCase(); }).filter(Boolean) : [];',
  '      for (var o = 0; o < opts.length; o++) {',
  '        if (opts[o].id === optionId) opts[o].votes = (Number(opts[o].votes) || 0) + 1;',
  '      }',
  '      if (voterEmail && voters.indexOf(String(voterEmail).trim().toLowerCase()) < 0) {',
  '        voters.push(String(voterEmail).trim().toLowerCase());',
  '      }',
  '      sheet.getRange(i + 2, 5).setValue(JSON.stringify(opts));',
  '      sheet.getRange(i + 2, 6).setValue(voters.join(", "));',
  '      return { options: opts };',
  '    }',
  '  }',
  '  return { ok: false };',
  '}',
  '',
  'function seedWorkbookIfEmpty_(seedTabs, forceOverwrite) {',
  '  var ss = SpreadsheetApp.getActiveSpreadsheet();',
  '  var seeded = [];',
  '  var tabNames = Object.keys(TAB_HEADERS);',
  '  for (var i = 0; i < tabNames.length; i++) {',
  '    var name = tabNames[i];',
  '    var rows = seedTabs[name];',
  '    if (!rows || !rows.length) continue;',
  '    var sheet = ss.getSheetByName(name);',
  '    var headers = TAB_HEADERS[name];',
  '    if (forceOverwrite && sheet.getLastRow() > 1) {',
  '      sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).clearContent();',
  '    }',
  '    if (sheet.getLastRow() <= 1) {',
  '      var matrix = rows.map(function(rObj) {',
  '        return headers.map(function(col) {',
  '          var v = rObj[col];',
  '          return (v === undefined || v === null) ? "" : v;',
  '        });',
  '      });',
  '      sheet.getRange(2, 1, matrix.length, headers.length).setValues(matrix);',
  '      seeded.push(name);',
  '    }',
  '  }',
  '  return { seededTabs: seeded };',
  '}'
].join('\n');

// ============================================================================
// GOOGLE SHEETS <-> APP DATA HYDRATION & SERIALIZATION HELPERS
// ============================================================================

function parseSheetBool(val, fallback = false) {
  if (typeof val === 'boolean') return val;
  if (val === null || val === undefined || String(val).trim() === '') return fallback;
  const s = String(val).trim().toLowerCase();
  if (['true', 'yes', '1', 'y'].includes(s)) return true;
  if (['false', 'no', '0', 'n'].includes(s)) return false;
  return fallback;
}

function buildSeedTabsPayload({
  branding,
  sessionTracks,
  speakers,
  sessions,
  floorRooms,
  users,
  rsvps,
  checkins,
  announcements,
  eventGuide,
  formFields,
  engagement
}) {
  const now = new Date().toISOString();
  const safeUrl = (u) => (u && !String(u).startsWith('data:') ? u : '');

  const brandingDescriptions = {
    title: 'Main Conference Headline',
    subtitle: 'Inservice Subtitle',
    dateDisplay: 'Displayed Conference Date',
    venueName: 'Campus & Venue Location',
    heroDescription: 'Hero Welcome Paragraph',
    primaryBg: 'Night Sky Navy Hex Color',
    auroraTeal: 'Aurora Teal Accent Hex Color',
    auroraViolet: 'Aurora Violet Accent Hex Color',
    accentGold: 'Headline & CTA Gold Hex Color',
    colorMode: 'dark or light',
    overallCapacity: 'Overall Confirmed Attendee Cap',
    logoDataUrl: 'Google Drive / Direct Brand Logo URL',
    logoShape: 'natural or circle',
    logoLightBg: 'TRUE for white pill behind logo',
    headerFeatureDataUrl: 'Google Drive / Direct Header Featured Image URL',
    heroBannerDataUrl: 'Google Drive / Direct Hero Backdrop URL',
    showAnnouncements: 'Show Announcements on Public Microsite',
    showAgendaPreview: 'Show Agenda on Public Microsite',
    showFloorPlanPublic: 'Show Room Locations Directory on Public Microsite',
    showEventGuidePublic: 'Show Event Guide on Public Microsite'
  };

  return {
    Branding_Settings: Object.keys(DEFAULT_BRANDING).map((k) => ({
      Setting_Key: k,
      Setting_Value: k.endsWith('DataUrl') ? safeUrl(branding[k]) : String(branding[k] ?? ''),
      Description: brandingDescriptions[k] || '',
      Updated_At: now
    })),
    Tracks: sessionTracks.map((t, idx) => ({
      Track_ID: `trk-${idx + 1}`,
      Track_Name: t,
      Sort_Order: idx + 1,
      Active: 'TRUE'
    })),
    Speakers: speakers.map((sp) => ({
      Speaker_ID: sp.id,
      Speaker_Name: sp.name,
      Title_Role: sp.titleRole || '',
      Organization_District: sp.organization || '',
      Speaker_Bio: sp.bio || '',
      Email: sp.email || ''
    })),
    Sessions: sessions.map((s) => ({
      Session_ID: s.id,
      Title: s.title,
      Speaker_IDs: s.speakerIds || '',
      Speaker_Display_Names: s.speaker || '',
      Speaker_Bio_Override: s.speakerBio || '',
      Track_Name: s.track || '',
      Time_Slot: s.timeSlot || '',
      Room_Name: s.room || '',
      Capacity: Number(s.capacity || 40),
      CheckIn_Code_6Char: String(s.code || '').trim().toUpperCase(),
      Resources_URL: s.resourcesUrl || '',
      Description: s.description || ''
    })),
    Rooms: floorRooms.map((rm) => ({
      Room_ID: rm.id,
      Room_Name: rm.name,
      Building_Wing_Floor: rm.wing || '',
      Capacity: Number(rm.capacity || 40),
      Accessibility_AV_Notes: rm.notes || ''
    })),
    People_Users: users.map((u) => ({
      User_ID: u.id,
      Full_Name: u.name,
      Google_Email: (u.email || '').trim().toLowerCase(),
      Role: u.role || 'attendee',
      School_District: u.district || 'Copper Country ISD',
      Registration_Status: u.status || 'confirmed',
      Google_Verified: u.googleVerified ? 'TRUE' : 'FALSE',
      Google_UID: u.googleUid || '',
      Photo_URL: u.photoURL || '',
      Educator_Role: u.customResponses?.jobRole || '',
      MOECS_PIC_Number: u.customResponses?.picNumber || '',
      Dietary_Restrictions: u.customResponses?.dietary || '',
      Allergy_Notes: u.customResponses?.allergyNotes || '',
      Custom_Fields_JSON: JSON.stringify(u.customResponses || {}),
      Registered_At: u.registeredAt || now,
      Last_Login_At: u.lastLoginAt || ''
    })),
    Schedules_RSVPs: rsvps.map((r, idx) => {
      const u = users.find((usr) => usr.id === r.userId || (r.googleEmail && usr.email.toLowerCase() === r.googleEmail.toLowerCase()));
      const s = sessions.find((ses) => ses.id === r.sessionId);
      return {
        RSVP_ID: r.id || `rsvp-${idx + 1}`,
        User_ID: u?.id || r.userId || '',
        Google_Email: (r.googleEmail || u?.email || '').trim().toLowerCase(),
        Attendee_Name: u?.name || r.attendeeName || '',
        Session_ID: r.sessionId,
        Session_Title: s?.title || '',
        Time_Slot: s?.timeSlot || '',
        Room_Name: s?.room || '',
        RSVP_Status: r.status || 'confirmed',
        Assigned_By: r.assignedBy || 'Self',
        Updated_At: now
      };
    }),
    CheckIns: checkins.map((c) => {
      const u = users.find((usr) => usr.id === c.userId || (c.googleEmail && usr.email.toLowerCase() === c.googleEmail.toLowerCase()));
      const s = sessions.find((ses) => ses.id === c.sessionId);
      return {
        CheckIn_ID: c.id,
        Timestamp: c.timestamp || now,
        User_ID: u?.id || c.userId || '',
        Google_Email: (c.googleEmail || u?.email || '').trim().toLowerCase(),
        Attendee_Name: u?.name || c.attendeeName || '',
        School_District: u?.district || '',
        MOECS_PIC_Number: u?.customResponses?.picNumber || '',
        Session_ID: c.sessionId,
        Session_Title: s?.title || '',
        Session_Code_6Char: s?.code || '',
        Time_Slot: s?.timeSlot || '',
        Room_Name: s?.room || '',
        Verification_Method: c.method || 'Typed Session Code'
      };
    }),
    Announcements: announcements.map((a) => ({
      Announcement_ID: a.id,
      Title: a.title,
      Message: a.message,
      Target_Audience: a.audience || 'All Attendees',
      Is_Urgent_Banner: a.urgent ? 'TRUE' : 'FALSE',
      Created_At: a.createdAt || now
    })),
    Event_Guide: Object.keys(DEFAULT_EVENT_GUIDE).map((k) => ({
      Guide_Key: k,
      Guide_Value: String(eventGuide[k] ?? ''),
      Updated_At: now
    })),
    Form_Fields: formFields.map((f, idx) => ({
      Field_ID: f.id,
      Field_Label: f.label,
      Field_Type: f.type || 'text',
      Is_Required: f.required ? 'TRUE' : 'FALSE',
      Dropdown_Options_CSV: (f.options || []).join(', '),
      Conditional_Parent_Field_ID: f.conditionalOnField || '',
      Conditional_Trigger_Value: f.conditionalValue || '',
      Sort_Order: idx + 1
    })),
    Session_QA: engagement.questions.map((q) => {
      const s = sessions.find((ses) => ses.id === q.sessionId);
      return {
        Question_ID: q.id,
        Session_ID: q.sessionId,
        Session_Title: s?.title || '',
        Author_Name: q.authorName || 'Attendee',
        Author_Email: q.authorEmail || '',
        Question_Text: q.text || '',
        Official_Answer: q.answer || '',
        Upvotes: Number(q.upvotes || 1),
        Created_At: q.createdAt || now
      };
    }),
    Live_Polls: engagement.polls.map((p) => {
      const s = sessions.find((ses) => ses.id === p.sessionId);
      return {
        Poll_ID: p.id,
        Session_ID: p.sessionId,
        Session_Title: s?.title || '',
        Question_Text: p.question || '',
        Options_And_Votes_JSON: JSON.stringify(p.options || []),
        Voted_User_Emails_CSV: (p.votedUserEmails || []).join(', '),
        Created_At: p.createdAt || now
      };
    }),
    Feedback_Surveys: engagement.surveys.map((srv) => {
      const s = sessions.find((ses) => ses.id === srv.sessionId);
      const u = users.find((usr) => usr.id === srv.userId);
      return {
        Survey_ID: srv.id,
        Session_ID: srv.sessionId,
        Session_Title: s?.title || '',
        User_ID: srv.userId || '',
        Google_Email: srv.googleEmail || u?.email || '',
        Attendee_Name: srv.attendeeName || u?.name || 'Attendee',
        Star_Rating: Number(srv.rating || 5),
        Feedback_Comment: srv.comment || '',
        Submitted_At: srv.createdAt || now
      };
    })
  };
}

function hydrateStateFromWorkbookTabs(tabs) {
  if (!tabs || typeof tabs !== 'object') return null;

  // 1. Branding_Settings
  const nextBranding = { ...DEFAULT_BRANDING };
  const boolBrandingKeys = new Set([
    'logoLightBg',
    'showAnnouncements',
    'showAgendaPreview',
    'showFloorPlanPublic',
    'showEventGuidePublic'
  ]);
  (tabs.Branding_Settings || []).forEach((row) => {
    const k = String(row.Setting_Key || '').trim();
    if (!k || !(k in nextBranding)) return;
    const rawVal = row.Setting_Value;
    if (boolBrandingKeys.has(k)) {
      nextBranding[k] = parseSheetBool(rawVal, DEFAULT_BRANDING[k]);
    } else if (k === 'overallCapacity') {
      nextBranding[k] = Number(rawVal || DEFAULT_BRANDING.overallCapacity);
    } else if (rawVal !== undefined && rawVal !== null && String(rawVal) !== '') {
      nextBranding[k] = String(rawVal);
    } else if (k.endsWith('DataUrl')) {
      nextBranding[k] = '';
    }
  });

  // 2. Tracks
  const rawTracks = [...(tabs.Tracks || [])]
    .filter((r) => parseSheetBool(r.Active, true) && String(r.Track_Name || '').trim())
    .sort((a, b) => Number(a.Sort_Order || 999) - Number(b.Sort_Order || 999))
    .map((r) => String(r.Track_Name).trim());
  const nextTracks = rawTracks.length > 0 ? Array.from(new Set(rawTracks)) : DEFAULT_TRACKS;

  // 3. Speakers
  const nextSpeakers = (tabs.Speakers || [])
    .filter((r) => String(r.Speaker_Name || '').trim())
    .map((r, idx) => ({
      id: String(r.Speaker_ID || `spk-${idx + 1}`).trim(),
      name: String(r.Speaker_Name || '').trim(),
      titleRole: String(r.Title_Role || '').trim(),
      organization: String(r.Organization_District || '').trim(),
      bio: String(r.Speaker_Bio || '').trim(),
      email: String(r.Email || '').trim().toLowerCase()
    }));

  // 4. Sessions
  const nextSessions = (tabs.Sessions || [])
    .filter((r) => String(r.Title || '').trim())
    .map((r, idx) => ({
      id: String(r.Session_ID || `ses-${idx + 1}`).trim(),
      title: String(r.Title || '').trim(),
      speakerIds: String(r.Speaker_IDs || '').trim(),
      speaker: String(r.Speaker_Display_Names || '').trim(),
      speakerBio: String(r.Speaker_Bio_Override || '').trim(),
      track: String(r.Track_Name || nextTracks[0] || 'General').trim(),
      timeSlot: String(r.Time_Slot || '10:00 AM - 11:15 AM').trim(),
      room: String(r.Room_Name || 'TBD').trim(),
      capacity: Number(r.Capacity || 40),
      code: String(r.CheckIn_Code_6Char || 'CCISD1').trim().toUpperCase(),
      resourcesUrl: String(r.Resources_URL || '').trim(),
      description: String(r.Description || '').trim()
    }));

  // 5. Rooms
  const nextRooms = (tabs.Rooms || [])
    .filter((r) => String(r.Room_Name || '').trim())
    .map((r, idx) => ({
      id: String(r.Room_ID || `rm-${idx + 1}`).trim(),
      name: String(r.Room_Name || '').trim(),
      wing: String(r.Building_Wing_Floor || 'Level 1').trim(),
      capacity: Number(r.Capacity || 40),
      notes: String(r.Accessibility_AV_Notes || '').trim()
    }));

  // 6. People_Users
  const nextUsers = (tabs.People_Users || [])
    .filter((r) => {
      const em = String(r.Google_Email || '').trim().toLowerCase();
      return String(em || r.Full_Name || '').trim() && em !== 'admin@ccisd.net';
    })
    .map((r, idx) => {
      let parsedCustom = {};
      if (r.Custom_Fields_JSON) {
        try {
          parsedCustom = JSON.parse(String(r.Custom_Fields_JSON));
        } catch (_) {
          parsedCustom = {};
        }
      }
      if (r.Educator_Role) parsedCustom.jobRole = String(r.Educator_Role).trim();
      if (r.MOECS_PIC_Number) parsedCustom.picNumber = String(r.MOECS_PIC_Number).trim();
      if (r.Dietary_Restrictions) parsedCustom.dietary = String(r.Dietary_Restrictions).trim();
      if (r.Allergy_Notes) parsedCustom.allergyNotes = String(r.Allergy_Notes).trim();

      const cleanEmail = String(r.Google_Email || '').trim().toLowerCase();
      const isPrimaryAdmin = cleanEmail === PRIMARY_ADMIN_EMAIL;

      return {
        id: String(r.User_ID || `usr-${idx + 1}`).trim(),
        name: String(
          r.Full_Name || (isPrimaryAdmin ? PRIMARY_ADMIN_NAME : r.Google_Email || 'Educator')
        ).trim(),
        email: cleanEmail,
        role:
          isPrimaryAdmin || String(r.Role || 'attendee').trim().toLowerCase() === 'admin'
            ? 'admin'
            : 'attendee',
        district: String(r.School_District || 'Copper Country ISD').trim(),
        status:
          String(r.Registration_Status || 'confirmed').trim().toLowerCase() === 'waitlisted'
            ? 'waitlisted'
            : 'confirmed',
        googleVerified: parseSheetBool(r.Google_Verified, false),
        googleUid: String(r.Google_UID || '').trim(),
        photoURL: String(r.Photo_URL || '').trim(),
        authProvider: 'google.com',
        registeredAt: String(r.Registered_At || new Date().toISOString()),
        lastLoginAt: String(r.Last_Login_At || ''),
        customResponses: parsedCustom
      };
    });

  if (
    nextUsers.length > 0 &&
    !nextUsers.some((u) => u.email.toLowerCase() === PRIMARY_ADMIN_EMAIL)
  ) {
    nextUsers.unshift({ ...DEFAULT_USERS[0] });
  }

  const findUserByIdOrEmail = (uid, email) => {
    const cleanId = String(uid || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    return (
      nextUsers.find(
        (u) =>
          (cleanId && u.id === cleanId) ||
          (cleanEmail && u.email.toLowerCase() === cleanEmail)
      ) || null
    );
  };

  // 7. Schedules_RSVPs (Supports email-based matching even when User_ID was omitted in Sheets!)
  const nextRsvps = (tabs.Schedules_RSVPs || [])
    .filter((r) => String(r.Session_ID || r.Session_Title || '').trim())
    .map((r, idx) => {
      const matchedUser = findUserByIdOrEmail(r.User_ID, r.Google_Email);
      const matchedSession =
        nextSessions.find((s) => s.id === String(r.Session_ID || '').trim()) ||
        nextSessions.find(
          (s) =>
            String(r.Session_Title || '').trim() &&
            s.title.toLowerCase() === String(r.Session_Title).trim().toLowerCase()
        );
      return {
        id: String(r.RSVP_ID || `rsvp-${idx + 1}`).trim(),
        userId: matchedUser?.id || String(r.User_ID || '').trim(),
        googleEmail: String(r.Google_Email || matchedUser?.email || '').trim().toLowerCase(),
        attendeeName: String(r.Attendee_Name || matchedUser?.name || '').trim(),
        sessionId: matchedSession?.id || String(r.Session_ID || '').trim(),
        status:
          String(r.RSVP_Status || 'confirmed').trim().toLowerCase() === 'waitlisted'
            ? 'waitlisted'
            : 'confirmed',
        assignedBy: String(r.Assigned_By || 'Self').trim()
      };
    })
    .filter((r) => r.sessionId && (r.userId || r.googleEmail));

  // 8. CheckIns (Supports email-based matching)
  const nextCheckins = (tabs.CheckIns || [])
    .filter((r) => String(r.Session_ID || r.Session_Code_6Char || '').trim())
    .map((r, idx) => {
      const matchedUser = findUserByIdOrEmail(r.User_ID, r.Google_Email);
      const matchedSession =
        nextSessions.find((s) => s.id === String(r.Session_ID || '').trim()) ||
        nextSessions.find(
          (s) =>
            String(r.Session_Code_6Char || '').trim() &&
            s.code === String(r.Session_Code_6Char).trim().toUpperCase()
        );
      return {
        id: String(r.CheckIn_ID || `chk-${idx + 1}`).trim(),
        userId: matchedUser?.id || String(r.User_ID || '').trim(),
        googleEmail: String(r.Google_Email || matchedUser?.email || '').trim().toLowerCase(),
        attendeeName: String(r.Attendee_Name || matchedUser?.name || '').trim(),
        sessionId: matchedSession?.id || String(r.Session_ID || '').trim(),
        timestamp: String(r.Timestamp || new Date().toISOString()),
        method: String(r.Verification_Method || 'Typed Session Code').trim()
      };
    })
    .filter((c) => c.sessionId && (c.userId || c.googleEmail));

  // 9. Announcements
  const nextAnnouncements = (tabs.Announcements || [])
    .filter((r) => String(r.Title || r.Message || '').trim())
    .map((r, idx) => ({
      id: String(r.Announcement_ID || `ann-${idx + 1}`).trim(),
      title: String(r.Title || '').trim(),
      message: String(r.Message || '').trim(),
      audience: String(r.Target_Audience || 'All Attendees').trim(),
      urgent: parseSheetBool(r.Is_Urgent_Banner, false),
      createdAt: String(r.Created_At || new Date().toISOString())
    }));

  // 10. Event_Guide
  const nextGuide = { ...DEFAULT_EVENT_GUIDE };
  (tabs.Event_Guide || []).forEach((r) => {
    const k = String(r.Guide_Key || '').trim();
    if (k && k in nextGuide && r.Guide_Value !== undefined && r.Guide_Value !== null) {
      nextGuide[k] = String(r.Guide_Value);
    }
  });

  // 11. Form_Fields
  const nextFields = (tabs.Form_Fields || [])
    .filter((r) => String(r.Field_Label || '').trim())
    .sort((a, b) => Number(a.Sort_Order || 999) - Number(b.Sort_Order || 999))
    .map((r, idx) => ({
      id: String(r.Field_ID || `fld-${idx + 1}`).trim(),
      label: String(r.Field_Label || '').trim(),
      type: String(r.Field_Type || 'text').trim().toLowerCase() === 'select' ? 'select' : 'text',
      required: parseSheetBool(r.Is_Required, false),
      options: String(r.Dropdown_Options_CSV || '')
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean),
      conditionalOnField: String(r.Conditional_Parent_Field_ID || '').trim(),
      conditionalValue: String(r.Conditional_Trigger_Value || '').trim()
    }));

  // 12, 13, 14. Engagement (Session_QA, Live_Polls, Feedback_Surveys)
  const nextQuestions = (tabs.Session_QA || [])
    .filter((r) => String(r.Question_Text || '').trim())
    .map((r, idx) => ({
      id: String(r.Question_ID || `q-${idx + 1}`).trim(),
      sessionId: String(r.Session_ID || '').trim(),
      authorName: String(r.Author_Name || 'Attendee').trim(),
      authorEmail: String(r.Author_Email || '').trim().toLowerCase(),
      text: String(r.Question_Text || '').trim(),
      answer: String(r.Official_Answer || '').trim(),
      upvotes: Number(r.Upvotes || 1),
      createdAt: String(r.Created_At || new Date().toISOString())
    }));

  const nextPolls = (tabs.Live_Polls || [])
    .filter((r) => String(r.Question_Text || '').trim())
    .map((r, idx) => {
      let opts = [];
      try {
        opts = JSON.parse(String(r.Options_And_Votes_JSON || '[]'));
      } catch (_) {
        opts = [];
      }
      return {
        id: String(r.Poll_ID || `poll-${idx + 1}`).trim(),
        sessionId: String(r.Session_ID || '').trim(),
        question: String(r.Question_Text || '').trim(),
        options: Array.isArray(opts) ? opts : [],
        votedUserEmails: String(r.Voted_User_Emails_CSV || '')
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
        createdAt: String(r.Created_At || new Date().toISOString())
      };
    });

  const nextSurveys = (tabs.Feedback_Surveys || [])
    .filter((r) => String(r.Session_ID || '').trim())
    .map((r, idx) => {
      const matchedUser = findUserByIdOrEmail(r.User_ID, r.Google_Email);
      return {
        id: String(r.Survey_ID || `srv-${idx + 1}`).trim(),
        sessionId: String(r.Session_ID || '').trim(),
        userId: matchedUser?.id || String(r.User_ID || 'guest').trim(),
        googleEmail: String(r.Google_Email || matchedUser?.email || '').trim().toLowerCase(),
        attendeeName: String(r.Attendee_Name || matchedUser?.name || 'Attendee').trim(),
        rating: Number(r.Star_Rating || 5),
        comment: String(r.Feedback_Comment || '').trim(),
        createdAt: String(r.Submitted_At || new Date().toISOString())
      };
    });

  return {
    branding: nextBranding,
    sessionTracks: nextTracks,
    speakers: nextSpeakers,
    sessions: nextSessions,
    floorRooms: nextRooms,
    users: nextUsers,
    rsvps: nextRsvps,
    checkins: nextCheckins,
    announcements: nextAnnouncements,
    eventGuide: nextGuide,
    formFields: nextFields,
    engagement: {
      questions: nextQuestions,
      polls: nextPolls,
      surveys: nextSurveys
    }
  };
}

function recordBelongsToUser(record, user) {
  if (!record || !user) return false;
  if (record.userId && user.id && record.userId === user.id) return true;
  if (
    record.googleEmail &&
    user.email &&
    record.googleEmail.trim().toLowerCase() === user.email.trim().toLowerCase()
  ) {
    return true;
  }
  return false;
}

// ============================================================================
// REUSABLE BRANDING COMPONENTS (FLATTENED INSERVICE ICON, SEAL & TREELINE)
// ============================================================================

let cachedFlattenedInserviceUrl = null;

function getFlattenedInserviceDataUrl() {
  if (cachedFlattenedInserviceUrl) return cachedFlattenedInserviceUrl;
  if (typeof document === 'undefined') return '';

  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Deep Starry Night Sky Base Gradient
  const skyGrad = ctx.createLinearGradient(120, 0, 520, 1000);
  skyGrad.addColorStop(0, '#0d1438');
  skyGrad.addColorStop(0.42, '#152759');
  skyGrad.addColorStop(0.78, '#1d3e76');
  skyGrad.addColorStop(1, '#1b375e');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1000, 1000);

  // Helper to paint soft blurred aurora ribbons safely across all browsers
  const withBlur = (px, drawFn) => {
    ctx.save();
    try {
      ctx.filter = `blur(${px}px)`;
    } catch (_) {
      // Fallback if filter unsupported
    }
    drawFn();
    ctx.restore();
  };

  // 2. Northern Lights (Aurora Borealis) Violet, Mint-Aqua & Emerald Ribbons
  withBlur(32, () => {
    // Upper violet-purple aurora band curving into upper-right sky
    const violetGrad = ctx.createLinearGradient(60, 620, 860, 0);
    violetGrad.addColorStop(0, 'rgba(124, 58, 237, 0.08)');
    violetGrad.addColorStop(0.22, 'rgba(139, 92, 246, 0.54)');
    violetGrad.addColorStop(0.55, 'rgba(124, 58, 237, 0.50)');
    violetGrad.addColorStop(0.82, 'rgba(139, 92, 246, 0.72)');
    violetGrad.addColorStop(1, 'rgba(109, 40, 217, 0.48)');
    ctx.fillStyle = violetGrad;
    ctx.beginPath();
    ctx.moveTo(-20, 635);
    ctx.bezierCurveTo(190, 470, 520, 310, 765, -30);
    ctx.lineTo(895, -30);
    ctx.bezierCurveTo(680, 250, 340, 465, 35, 700);
    ctx.closePath();
    ctx.fill();

    // Main mint-aqua & northern-lights emerald sweep curving up to top-right edge
    const mintGrad = ctx.createLinearGradient(40, 695, 985, 10);
    mintGrad.addColorStop(0, 'rgba(74, 222, 128, 0.18)');
    mintGrad.addColorStop(0.24, 'rgba(134, 239, 172, 0.65)');
    mintGrad.addColorStop(0.58, 'rgba(94, 234, 212, 0.60)');
    mintGrad.addColorStop(0.82, 'rgba(110, 231, 183, 0.78)');
    mintGrad.addColorStop(1, 'rgba(52, 211, 153, 0.72)');
    ctx.fillStyle = mintGrad;
    ctx.beginPath();
    ctx.moveTo(-10, 690);
    ctx.bezierCurveTo(240, 535, 645, 340, 915, -25);
    ctx.lineTo(1020, -10);
    ctx.bezierCurveTo(925, 195, 685, 335, 65, 755);
    ctx.closePath();
    ctx.fill();
  });

  // Crisp inner luminous pale-mint core & upper-right vertical aurora curtains
  withBlur(13, () => {
    ctx.strokeStyle = 'rgba(209, 250, 229, 0.72)';
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(25, 665);
    ctx.bezierCurveTo(285, 515, 745, 295, 975, 18);
    ctx.stroke();

    // Vertical violet & emerald curtain streaks in upper-right corner (no seal overlay)
    const violetStreaks = [
      [718, 220, 762, 48],
      [754, 198, 804, 8]
    ];
    violetStreaks.forEach(([x1, y1, x2, y2]) => {
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });

    const greenStreaks = [
      [742, 242, 815, 92],
      [808, 208, 888, 36],
      [878, 168, 962, 6],
      [932, 118, 992, 4]
    ];
    greenStreaks.forEach(([x1, y1, x2, y2]) => {
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.46)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
  });

  // 3. Background Starfield & Illustrated 5-Point Sparkle Stars
  const drawFiveStar = (cx, cy, rOuter, rInner, fill, rot = -Math.PI / 2, roundness = 0) => {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = rot + (Math.PI / 5) * i;
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (roundness > 0) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = roundness;
      ctx.strokeStyle = fill;
      ctx.stroke();
    }
    ctx.restore();
  };

  const bgDots = [
    [48, 128, 2, '#93c5fd'], [102, 74, 2.2, '#e0f2fe'], [95, 166, 2, '#38bdf8'],
    [136, 98, 1.8, '#fde047'], [216, 62, 2, '#cbd5e1'], [238, 148, 2.2, '#f9a8d4'],
    [296, 114, 1.8, '#93c5fd'], [438, 86, 2.2, '#e2e8f0'], [504, 106, 2.4, '#fcd34d'],
    [548, 42, 2, '#93c5fd'], [632, 34, 2.2, '#fde047'], [652, 92, 1.8, '#c4b5fd'],
    [565, 210, 2, '#fde047'], [602, 182, 2, '#93c5fd'], [46, 245, 2.2, '#a78bfa'],
    [86, 512, 2.2, '#fb923c'], [35, 430, 1.8, '#c084fc'], [148, 456, 2, '#fde047'],
    [905, 348, 2.2, '#fde047'], [795, 388, 1.8, '#93c5fd'], [948, 472, 2, '#c4b5fd'],
    [832, 488, 1.8, '#e2e8f0'], [972, 224, 1.8, '#fde047']
  ];
  bgDots.forEach(([x, y, r, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Signature small illustrated 5-point stars in sky
  drawFiveStar(168, 173, 10, 4.5, '#fdba74', -1.2, 2);
  drawFiveStar(73, 308, 8, 3.6, '#9333ea', -1.4, 1.5);
  drawFiveStar(368, 118, 8, 3.6, '#7c3aed', -1.5, 1.5);

  // Crisp 4-point '+' cross sparkles matching the clean artwork
  const drawCrossSparkle = (cx, cy, size, col) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(cx - size, cy);
    ctx.lineTo(cx + size, cy);
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx, cy + size);
    ctx.stroke();
  };
  drawCrossSparkle(830, 146, 6.5, 'rgba(186, 230, 253, 0.88)');
  drawCrossSparkle(906, 175, 4.5, 'rgba(253, 224, 71, 0.85)');
  drawCrossSparkle(58, 398, 4.5, 'rgba(147, 197, 253, 0.65)');
  drawCrossSparkle(847, 583, 6, 'rgba(147, 197, 253, 0.65)');

  // 4. Exact Keweenaw, Houghton & Baraga Counties Peninsula Silhouette
  const coastPoints = [
    [584, 246], [625, 245], [656, 247], [676, 255], [696, 261],
    [712, 276], [714, 291], [705, 296], [691, 289], [668, 289],
    [642, 293], [633, 308], [630, 329], [616, 350], [590, 366],
    [555, 382], [518, 408], [494, 439], [476, 466], [446, 488],
    [432, 518], [404, 544], [396, 578], [397, 624], [402, 668],
    [411, 718], [425, 688], [445, 658], [464, 644], [488, 614],
    [508, 574], [523, 536], [538, 518], [543, 525], [537, 544],
    [568, 516], [604, 495], [634, 488], [637, 498], [614, 524],
    [584, 554], [573, 568], [590, 567], [624, 546], [662, 535],
    [706, 534], [744, 544], [754, 574], [748, 630], [752, 688],
    [740, 742], [704, 758], [634, 761], [554, 766], [482, 772],
    [432, 786], [388, 762], [356, 722], [314, 707], [252, 706],
    [217, 686], [218, 642], [201, 594], [198, 542], [212, 512],
    [238, 490], [253, 462], [288, 436], [348, 400], [384, 369],
    [410, 336], [456, 314], [506, 285], [548, 258]
  ];

  const traceSmoothPolygon = (pts) => {
    ctx.beginPath();
    const len = pts.length;
    const mid0x = (pts[len - 1][0] + pts[0][0]) / 2;
    const mid0y = (pts[len - 1][1] + pts[0][1]) / 2;
    ctx.moveTo(mid0x, mid0y);
    for (let i = 0; i < len; i += 1) {
      const curr = pts[i];
      const next = pts[(i + 1) % len];
      const midX = (curr[0] + next[0]) / 2;
      const midY = (curr[1] + next[1]) / 2;
      ctx.quadraticCurveTo(curr[0], curr[1], midX, midY);
    }
    ctx.closePath();
  };

  // Soft outer cyan-blue atmospheric glow around the peninsula
  withBlur(18, () => {
    traceSmoothPolygon(coastPoints);
    ctx.fillStyle = 'rgba(125, 211, 252, 0.25)';
    ctx.fill();
  });

  // Main dark midnight-navy landmass fill & double-toned coastline rim
  traceSmoothPolygon(coastPoints);
  const landGrad = ctx.createLinearGradient(250, 260, 700, 760);
  landGrad.addColorStop(0, '#10203a');
  landGrad.addColorStop(0.6, '#122441');
  landGrad.addColorStop(1, '#152a4a');
  ctx.fillStyle = landGrad;
  ctx.fill();

  ctx.lineJoin = 'round';
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#0c182d';
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#29456b';
  ctx.stroke();

  // 5. Exact 15 Golden Stars & Gapped White Constellation Lines
  const stars = [
    [586, 308], // 0: Copper Harbor / Grant Twp
    [437, 381], // 1: Eagle Harbor / Allouez
    [405, 444], // 2: Calumet (CLK)
    [443, 474], // 3: Lake Linden-Hubbell
    [338, 505], // 4: Hancock
    [405, 524], // 5: Dollar Bay-Tamarack City
    [238, 545], // 6: Stanton Twp
    [299, 542], // 7: Adams Twp / West Houghton
    [363, 554], // 8: Houghton-Portage Twp
    [298, 601], // 9: South Range / Painesdale
    [356, 619], // 10: Chassell Twp
    [264, 659], // 11: Elm River Twp
    [374, 697], // 12: Baraga
    [480, 667], // 13: L'Anse
    [633, 588]  // 14: Arvon Twp / Skanee
  ];

  const links = [
    [0, 1],
    [1, 2],
    // East peninsula chain
    [2, 3],
    [3, 5],
    [5, 8],
    [8, 10],
    [10, 12],
    // West peninsula chain
    [2, 4],
    [4, 7],
    [7, 6],
    [6, 9],
    [9, 11],
    [11, 12],
    // Baraga-L'Anse-Arvon eastern chain
    [12, 13],
    [13, 14]
  ];

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.7;
  ctx.lineCap = 'round';
  const starGap = 18.5;
  links.forEach(([iA, iB]) => {
    const [x1, y1] = stars[iA];
    const [x2, y2] = stars[iB];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist > starGap * 2 + 3) {
      const ux = dx / dist;
      const uy = dy / dist;
      ctx.beginPath();
      ctx.moveTo(x1 + ux * starGap, y1 + uy * starGap);
      ctx.lineTo(x2 - ux * starGap, y2 - uy * starGap);
      ctx.stroke();
    }
  });

  stars.forEach(([cx, cy]) => {
    drawFiveStar(cx, cy, 13.5, 6.2, '#facc15', -Math.PI / 2, 4.5);
  });

  // 6. Layered Storybook Evergreen Pine Treeline Along Bottom
  const drawEvergreen = (tipX, tipY, height, halfWidth, baseColor, highlightColor) => {
    const tiers = 5;
    ctx.save();
    for (let t = tiers - 1; t >= 0; t -= 1) {
      const topRatio = t / tiers;
      const botRatio = (t + 1.28) / tiers;
      const yTop = tipY + height * topRatio * 0.78;
      const yBot = tipY + height * Math.min(1.05, botRatio);
      const wBot = halfWidth * (0.34 + 0.72 * ((t + 1) / tiers));
      const wTop = halfWidth * (0.14 + 0.45 * (t / tiers));

      ctx.beginPath();
      if (t === 0) {
        ctx.moveTo(tipX, tipY);
      } else {
        ctx.moveTo(tipX - wTop, yTop);
        ctx.lineTo(tipX + wTop, yTop);
      }
      ctx.quadraticCurveTo(tipX + wBot * 0.65, yBot - 10, tipX + wBot, yBot);
      ctx.quadraticCurveTo(tipX + wBot * 0.45, yBot + 12, tipX + wBot * 0.15, yBot - 2);
      ctx.quadraticCurveTo(tipX, yBot + 14, tipX - wBot * 0.2, yBot - 1);
      ctx.quadraticCurveTo(tipX - wBot * 0.55, yBot + 11, tipX - wBot, yBot);
      if (t === 0) {
        ctx.quadraticCurveTo(tipX - wBot * 0.6, yBot - 12, tipX, tipY);
      } else {
        ctx.quadraticCurveTo(tipX - wBot * 0.65, yBot - 10, tipX - wTop, yTop);
      }
      ctx.closePath();

      const tGrad = ctx.createLinearGradient(tipX - wBot, yTop, tipX + wBot, yBot);
      tGrad.addColorStop(0, highlightColor);
      tGrad.addColorStop(0.55, baseColor);
      tGrad.addColorStop(1, '#162d2c');
      ctx.fillStyle = tGrad;
      ctx.fill();

      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(17, 34, 44, 0.72)';
      ctx.stroke();
    }
    ctx.restore();
  };

  // Solid forest base below y=885 so bottom edge is completely opaque
  ctx.fillStyle = '#18332f';
  ctx.fillRect(0, 885, 1000, 115);

  // Back ridge of misty pines (kept cleanly below the peninsula's southern coastline)
  const backTrees = [
    [24, 628, 305, 58, '#234a46', '#336659'],
    [138, 705, 260, 62, '#224443', '#315e54'],
    [232, 742, 240, 56, '#273852', '#394d6b'],
    [325, 768, 228, 58, '#234744', '#336358'],
    [422, 794, 206, 56, '#254c46', '#386c5c'],
    [522, 788, 212, 56, '#224242', '#305c55'],
    [612, 788, 215, 60, '#264b46', '#396b5c'],
    [708, 772, 228, 58, '#244545', '#336058'],
    [838, 742, 250, 62, '#254a45', '#396b5b'],
    [945, 748, 250, 58, '#234344', '#325b56']
  ];
  backTrees.forEach((t) => drawEvergreen(...t));

  // Front ridge of detailed storybook evergreens (including the dusky purple-slate pine at x=906)
  const frontTrees = [
    [-6, 755, 260, 64, '#295743', '#467c56'],
    [88, 696, 315, 78, '#2d5f47', '#528c60'],
    [186, 752, 260, 72, '#2b5a45', '#4b835a'],
    [282, 795, 220, 64, '#275240', '#437652'],
    [376, 814, 204, 62, '#2c5c46', '#4c845b'],
    [474, 804, 214, 66, '#295542', '#467b55'],
    [572, 824, 195, 60, '#254d3d', '#3f6f4e'],
    [668, 798, 220, 68, '#2d5d46', '#4e875d'],
    [776, 706, 308, 80, '#2e6148', '#548e61'],
    [852, 825, 195, 62, '#27513f', '#427551'],
    [906, 768, 244, 64, '#2f3249', '#474a66'],
    [988, 696, 316, 76, '#2d5e46', '#4f895e']
  ];
  frontTrees.forEach((t) => drawEvergreen(...t));

  cachedFlattenedInserviceUrl = canvas.toDataURL('image/jpeg', 0.95);
  return cachedFlattenedInserviceUrl;
}

function InserviceConstellationArtwork({ className = 'w-full h-full' }) {
  const flattenedSrc = useMemo(() => getFlattenedInserviceDataUrl(), []);

  return (
    <img
      src={flattenedSrc}
      alt="CCISD A Constellation of Learning — Copper Country Keweenaw Constellation Emblem"
      className={`${className} object-cover select-none block`}
    />
  );
}

function CCISDEmblem({ customLogo, logoShape = 'natural', logoLightBg = false, size = 48 }) {
  const flattenedSrc = useMemo(() => getFlattenedInserviceDataUrl(), []);

  if (customLogo) {
    const isCircle = logoShape === 'circle';
    return (
      <div
        style={{ height: size, minWidth: isCircle ? size : undefined }}
        className={`inline-flex items-center justify-center shrink-0 overflow-hidden transition ${
          isCircle ? 'rounded-full aspect-square' : 'rounded-xl px-1.5 py-1'
        } ${logoLightBg ? 'bg-white shadow-sm border border-slate-300' : ''}`}
      >
        <img
          src={customLogo}
          alt="Copper Country ISD Conference Logo"
          style={{ maxHeight: size - (logoLightBg ? 8 : 0) }}
          className={`w-auto object-contain ${isCircle ? 'w-full h-full object-cover' : ''}`}
        />
      </div>
    );
  }

  // Default site icon uses the exact flattened Inservice Constellation graphic
  return (
    <div
      style={{ width: size, height: size }}
      className={`overflow-hidden border border-sky-200/40 shadow-md flex items-center justify-center shrink-0 bg-slate-950 ${
        logoShape === 'circle' ? 'rounded-full' : 'rounded-xl'
      }`}
    >
      <img
        src={flattenedSrc}
        alt="CCISD Inservice Constellation Icon"
        className="w-full h-full object-cover select-none block"
      />
    </div>
  );
}

function PineTreelineSVG() {
  return (
    <svg
      viewBox="0 0 1440 150"
      preserveAspectRatio="none"
      className="w-full h-16 sm:h-24 md:h-28 block pointer-events-none select-none"
    >
      <defs>
        <linearGradient id="pineBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a3a" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#0b112b" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="pineFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1f4d3d" />
          <stop offset="100%" stopColor="#091326" />
        </linearGradient>
      </defs>
      {/* Back ridge of trees */}
      <path
        d="M0,150 L0,95 L30,65 L55,95 L85,52 L115,92 L150,60 L180,98 L220,48 L255,92 L290,64 L325,98 L365,42 L405,94 L445,58 L480,96 L520,50 L560,94 L605,40 L645,92 L685,62 L720,96 L760,44 L800,92 L840,58 L880,95 L920,48 L960,92 L1005,38 L1045,92 L1085,60 L1125,95 L1165,45 L1205,90 L1250,55 L1290,95 L1335,48 L1375,92 L1410,62 L1440,95 L1440,150 Z"
        fill="url(#pineBack)"
      />
      {/* Foreground pines */}
      <path
        d="M0,150 L0,115 L40,78 L75,115 L120,68 L160,115 L205,74 L245,118 L295,62 L340,116 L385,78 L425,116 L475,58 L520,115 L570,76 L615,116 L665,52 L715,115 L765,75 L810,116 L860,64 L905,116 L955,72 L1000,116 L1050,58 L1100,114 L1150,74 L1195,115 L1245,62 L1295,115 L1345,76 L1390,116 L1440,74 L1440,150 Z"
        fill="url(#pineFront)"
      />
    </svg>
  );
}

// ============================================================================
// GOOGLE BRANDING & AVATAR IDENTITY HELPERS
// ============================================================================

function GoogleLogoSVG({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`${className} shrink-0`}>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.51-1.14 2.79-2.4 3.65v3.03h3.88c2.27-2.09 3.54-5.17 3.54-8.92z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.26c-.24-.72-.38-1.49-.38-2.26s.14-1.54.38-2.26V6.6H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.4l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.6l3.99 3.14c.95-2.85 3.6-4.99 6.72-4.99z"
      />
    </svg>
  );
}

function GoogleUserAvatar({ user, size = 40, showGoogleBadge = true }) {
  const [imgFailed, setImgFailed] = useState(false);
  const name = user?.name || user?.displayName || 'Educator';
  const email = user?.email || '';
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const palette = ['#1d4ed8', '#0f766e', '#6d28d9', '#b45309', '#be123c', '#0369a1'];
  const hash = (email || name)
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const bgColor = palette[hash % palette.length];

  return (
    <div style={{ width: size, height: size }} className="relative inline-flex shrink-0">
      {user?.photoURL && !imgFailed ? (
        <img
          src={user.photoURL}
          alt={`${name} Google profile`}
          onError={() => setImgFailed(true)}
          className="w-full h-full rounded-full object-cover border-2 border-white/80 shadow-sm"
        />
      ) : (
        <div
          style={{ backgroundColor: bgColor, fontSize: Math.max(11, Math.round(size * 0.36)) }}
          className="w-full h-full rounded-full text-white font-black flex items-center justify-center border-2 border-white/80 shadow-sm select-none"
        >
          {initials || 'G'}
        </div>
      )}
      {showGoogleBadge && (
        <span
          title="Verified Google Account"
          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white shadow flex items-center justify-center p-0.5 border border-slate-200"
        >
          <GoogleLogoSVG className="w-3 h-3" />
        </span>
      )}
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [branding, setBranding] = useState(DEFAULT_BRANDING);
  const [sessionTracks, setSessionTracks] = useState(DEFAULT_TRACKS);
  const [speakers, setSpeakers] = useState(DEFAULT_SPEAKERS);
  const [formFields, setFormFields] = useState(DEFAULT_FORM_FIELDS);
  const [sessions, setSessions] = useState(DEFAULT_SESSIONS);
  const [users, setUsers] = useState(DEFAULT_USERS);
  const [rsvps, setRsvps] = useState(DEFAULT_RSVPS);
  const [checkins, setCheckins] = useState(DEFAULT_CHECKINS);
  const [announcements, setAnnouncements] = useState(DEFAULT_ANNOUNCEMENTS);
  const [floorRooms, setFloorRooms] = useState(DEFAULT_FLOOR_ROOMS);
  const [eventGuide, setEventGuide] = useState(DEFAULT_EVENT_GUIDE);
  const [engagement, setEngagement] = useState(DEFAULT_ENGAGEMENT);

  // Google Sheets Bi-Directional Database Connection State
  const [sheetWebAppUrl, setSheetWebAppUrl] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem(SHEET_URL_STORAGE_KEY) || '';
    }
    return '';
  });
  const [sheetSyncStatus, setSheetSyncStatus] = useState('unconfigured'); // 'unconfigured' | 'connecting' | 'live' | 'syncing' | 'error'
  const [sheetVersion, setSheetVersion] = useState('');
  const [sheetLastSyncedAt, setSheetLastSyncedAt] = useState('');
  const [sheetSyncError, setSheetSyncError] = useState('');
  const [pendingWritesCount, setPendingWritesCount] = useState(0);
  const [autoPollEnabled, setAutoPollEnabled] = useState(true);

  const sheetVersionRef = useRef('');
  const pendingWritesRef = useRef(0);

  // Firebase Auth (for Google OAuth popup + sharing the connected Sheet URL across devices)
  const [firebaseUser, setFirebaseUser] = useState(null);

  // Active Google Account Session (Strictly determines unique Attendee & Admin identity)
  const [googleSession, setGoogleSession] = useState(null); // { uid, email, displayName, photoURL }
  const [pendingGoogleOnboarding, setPendingGoogleOnboarding] = useState(null);

  const [activePortal, setActivePortal] = useState('public'); // 'public' | 'attendee' | 'admin'
  const [attendeeTab, setAttendeeTab] = useState('my-schedule');
  const [attendeeTimeSlotFilter, setAttendeeTimeSlotFilter] = useState('ALL');
  const [pendingAttendeeTab, setPendingAttendeeTab] = useState(null);
  const [adminTab, setAdminTab] = useState('sheets-db');

  // Modals & notifications
  const [googleAuthModalMode, setGoogleAuthModalMode] = useState(null); // null | 'attendee' | 'admin'
  const [registrationConfirmation, setRegistrationConfirmation] = useState(null);
  const [activeSessionDetail, setActiveSessionDetail] = useState(null);
  const [roomCodeSheetSession, setRoomCodeSheetSession] = useState(null);
  const [confirmResetModal, setConfirmResetModal] = useState(false);
  const [toast, setToast] = useState(null);

  // ADA / WCAG Accessibility Controls
  const [adaLargeText, setAdaLargeText] = useState(false);
  const [adaHighContrast, setAdaHighContrast] = useState(false);

  // Resolve Sessions with Live Linked Speakers Tab Data (Speaker Name & Bio sync automatically!)
  const resolvedSessions = useMemo(() => {
    return sessions.map((ses) => {
      const idList = String(ses.speakerIds || '')
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
      const linkedById = speakers.filter((sp) => idList.includes(sp.id));
      const linkedByName =
        linkedById.length > 0
          ? linkedById
          : speakers.filter(
              (sp) =>
                sp.name &&
                String(ses.speaker || '')
                  .toLowerCase()
                  .includes(sp.name.toLowerCase())
            );

      const displaySpeaker =
        ses.speaker?.trim() ||
        linkedByName.map((sp) => sp.name).join(' & ') ||
        'CCISD Presenter';

      const derivedBio =
        ses.speakerBio?.trim() ||
        linkedByName
          .map((sp) =>
            [sp.titleRole, sp.organization, sp.bio].filter(Boolean).join(' — ')
          )
          .filter(Boolean)
          .join(' | ');

      return {
        ...ses,
        speaker: displaySpeaker,
        speakerBio: derivedBio
      };
    });
  }, [sessions, speakers]);

  // 1. Firebase Auth Listener (Used for Google OAuth Popup & Sharing Sheet Endpoint URL)
  useEffect(() => {
    if (!auth) return undefined;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Firebase initialization auth error:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
    });
    return () => unsubscribe();
  }, []);

  // Sync ONLY the Google Apps Script Web App Endpoint URL across visitors so once Admin connects the Sheet, every visitor uses the Google Sheet as the single source of truth!
  useEffect(() => {
    if (!firebaseUser || !db) return undefined;
    const configRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'ccisd_conference',
      'sheets_connection_v1'
    );
    const unsubscribe = onSnapshot(
      configRef,
      (snap) => {
        if (snap.exists()) {
          const remoteUrl = (snap.data()?.webAppUrl || '').trim();
          if (remoteUrl && remoteUrl !== sheetWebAppUrl) {
            setSheetWebAppUrl(remoteUrl);
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(SHEET_URL_STORAGE_KEY, remoteUrl);
            }
          }
        }
      },
      (err) => console.error('Sheet URL config sync error:', err)
    );
    return () => unsubscribe();
  }, [firebaseUser, sheetWebAppUrl]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4400);
  }, []);

  // --------------------------------------------------------------------------
  // BI-DIRECTIONAL GOOGLE SHEETS SYNC ENGINE (READ, POLL & GRANULAR ROW WRITES)
  // --------------------------------------------------------------------------

  const applyHydratedWorkbook = useCallback((hydrated, ver) => {
    if (!hydrated) return;
    setBranding(hydrated.branding);
    if (hydrated.sessionTracks.length > 0) setSessionTracks(hydrated.sessionTracks);
    if (hydrated.speakers.length > 0) setSpeakers(hydrated.speakers);
    if (hydrated.sessions.length > 0) setSessions(hydrated.sessions);
    if (hydrated.floorRooms.length > 0) setFloorRooms(hydrated.floorRooms);
    if (hydrated.users.length > 0) setUsers(hydrated.users);
    setRsvps(hydrated.rsvps);
    setCheckins(hydrated.checkins);
    setAnnouncements(hydrated.announcements);
    setEventGuide(hydrated.eventGuide);
    if (hydrated.formFields.length > 0) setFormFields(hydrated.formFields);
    setEngagement(hydrated.engagement);

    if (ver) {
      sheetVersionRef.current = String(ver);
      setSheetVersion(String(ver));
    }
    setSheetLastSyncedAt(new Date().toISOString());
    setSheetSyncStatus('live');
    setSheetSyncError('');
  }, []);

  const pullFullGoogleWorkbook = useCallback(
    async (overrideUrl, silent = false) => {
      const targetUrl = (overrideUrl !== undefined ? overrideUrl : sheetWebAppUrl || '').trim();
      if (!targetUrl) {
        setSheetSyncStatus('unconfigured');
        return false;
      }
      if (!silent) setSheetSyncStatus('connecting');
      try {
        const sep = targetUrl.includes('?') ? '&' : '?';
        const res = await fetch(`${targetUrl}${sep}action=readAll&_t=${Date.now()}`, {
          method: 'GET',
          redirect: 'follow'
        });
        const json = await res.json();
        if (!json || !json.ok) {
          throw new Error(json?.error || 'Google Sheet Web App returned an error.');
        }

        // Check if workbook is brand new / empty (no users and no sessions yet)
        const hasAnyRows =
          (json.tabs?.Sessions?.length || 0) > 0 ||
          (json.tabs?.People_Users?.length || 0) > 0;

        if (hasAnyRows) {
          const hydrated = hydrateStateFromWorkbookTabs(json.tabs);
          applyHydratedWorkbook(hydrated, json.version);
        } else {
          sheetVersionRef.current = String(json.version || '');
          setSheetVersion(String(json.version || ''));
          setSheetLastSyncedAt(new Date().toISOString());
          setSheetSyncStatus('live');
          setSheetSyncError('');
        }
        return true;
      } catch (err) {
        const msg = err?.message || 'Unable to reach Google Apps Script Web App URL.';
        setSheetSyncStatus('error');
        setSheetSyncError(msg);
        if (!silent) showToast(`Google Sheet Sync Error: ${msg}`, 'error');
        return false;
      }
    },
    [sheetWebAppUrl, applyHydratedWorkbook, showToast]
  );

  const checkWorkbookVersionAndSync = useCallback(async () => {
    const targetUrl = (sheetWebAppUrl || '').trim();
    if (!targetUrl || pendingWritesRef.current > 0) return;
    try {
      const sep = targetUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${targetUrl}${sep}action=version&_t=${Date.now()}`, {
        method: 'GET',
        redirect: 'follow'
      });
      const json = await res.json();
      if (json?.ok && json.version && String(json.version) !== sheetVersionRef.current) {
        await pullFullGoogleWorkbook(targetUrl, true);
      }
    } catch (_) {
      // Quietly ignore transient network hiccups during background poll
    }
  }, [sheetWebAppUrl, pullFullGoogleWorkbook]);

  // Initial pull + Live Background Polling + Window Focus / Tab Visibility Revalidation
  useEffect(() => {
    const cleanUrl = (sheetWebAppUrl || '').trim();
    if (!cleanUrl) {
      setSheetSyncStatus('unconfigured');
      return undefined;
    }

    pullFullGoogleWorkbook(cleanUrl, true);

    let intervalId = null;
    if (autoPollEnabled) {
      intervalId = setInterval(() => {
        checkWorkbookVersionAndSync();
      }, 6000);
    }

    const handleWindowFocus = () => {
      checkWorkbookVersionAndSync();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkWorkbookVersionAndSync();
      }
    };

    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (intervalId) clearInterval(intervalId);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [sheetWebAppUrl, autoPollEnabled, pullFullGoogleWorkbook, checkWorkbookVersionAndSync]);

  // Granular Row-Level POST Dispatcher (Uses text/plain to prevent CORS OPTIONS preflight failures on script.google.com)
  const dispatchSheetMutation = useCallback(
    async (action, payload = {}) => {
      const targetUrl = (sheetWebAppUrl || '').trim();
      if (!targetUrl) return null;

      pendingWritesRef.current += 1;
      setPendingWritesCount(pendingWritesRef.current);
      setSheetSyncStatus('syncing');

      try {
        const res = await fetch(targetUrl, {
          method: 'POST',
          redirect: 'follow',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify({ action, ...payload })
        });
        const json = await res.json();
        if (!json || !json.ok) {
          throw new Error(json?.error || `Failed Google Sheet write (${action})`);
        }
        if (json.version) {
          sheetVersionRef.current = String(json.version);
          setSheetVersion(String(json.version));
        }
        setSheetLastSyncedAt(new Date().toISOString());
        setSheetSyncStatus('live');
        setSheetSyncError('');
        return json.result || {};
      } catch (err) {
        const msg = err?.message || `Failed to write ${action} to Google Sheet.`;
        setSheetSyncStatus('error');
        setSheetSyncError(msg);
        showToast(`Google Sheet Write Error: ${msg}`, 'error');
        return null;
      } finally {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
        setPendingWritesCount(pendingWritesRef.current);
      }
    },
    [sheetWebAppUrl, showToast]
  );

  const handleSaveSheetWebAppUrl = async (nextUrl) => {
    const clean = (nextUrl || '').trim();
    setSheetWebAppUrl(clean);
    if (typeof window !== 'undefined') {
      if (clean) {
        window.localStorage.setItem(SHEET_URL_STORAGE_KEY, clean);
      } else {
        window.localStorage.removeItem(SHEET_URL_STORAGE_KEY);
      }
    }
    if (firebaseUser && db) {
      try {
        const configRef = doc(
          db,
          'artifacts',
          appId,
          'public',
          'data',
          'ccisd_conference',
          'sheets_connection_v1'
        );
        await setDoc(configRef, { webAppUrl: clean, updatedAt: new Date().toISOString() });
      } catch (e) {
        console.error('Could not save Sheet URL to shared config:', e);
      }
    }
    if (!clean) {
      setSheetSyncStatus('unconfigured');
      setSheetSyncError('');
      showToast('Disconnected Google Sheet Web App URL.', 'info');
      return;
    }
    const ok = await pullFullGoogleWorkbook(clean, false);
    if (ok) {
      showToast('Connected to Google Sheets Workbook! Live bi-directional sync is active.');
    }
  };

  const handleInitializeRemoteWorkbook = async (forceOverwrite = false) => {
    if (!sheetWebAppUrl.trim()) {
      showToast('Paste and connect your Google Apps Script Web App URL first.', 'warning');
      return;
    }
    const seedTabs = buildSeedTabsPayload({
      branding,
      sessionTracks,
      speakers,
      sessions,
      floorRooms,
      users,
      rsvps,
      checkins,
      announcements,
      eventGuide,
      formFields,
      engagement
    });
    const res = await dispatchSheetMutation('initializeWorkbook', {
      seedTabs,
      forceOverwrite
    });
    if (res) {
      await pullFullGoogleWorkbook(sheetWebAppUrl, true);
      showToast(
        forceOverwrite
          ? 'Re-initialized all 14 Google Sheet tabs with current conference data!'
          : 'Initialized 14-tab Google Sheet workbook and seeded any empty tabs!'
      );
    }
  };

  // Serialize a User object to a People_Users row for granular upsert
  const serializeUserToSheetRow = (u) => ({
    User_ID: u.id,
    Full_Name: u.name,
    Google_Email: (u.email || '').trim().toLowerCase(),
    Role: u.role || 'attendee',
    School_District: u.district || 'Copper Country ISD',
    Registration_Status: u.status || 'confirmed',
    Google_Verified: u.googleVerified ? 'TRUE' : 'FALSE',
    Google_UID: u.googleUid || '',
    Photo_URL: u.photoURL || '',
    Educator_Role: u.customResponses?.jobRole || '',
    MOECS_PIC_Number: u.customResponses?.picNumber || '',
    Dietary_Restrictions: u.customResponses?.dietary || '',
    Allergy_Notes: u.customResponses?.allergyNotes || '',
    Custom_Fields_JSON: JSON.stringify(u.customResponses || {}),
    Registered_At: u.registeredAt || new Date().toISOString(),
    Last_Login_At: u.lastLoginAt || ''
  });

  // Resolve the unique User Record bound to the currently signed-in Google Account
  const currentGoogleUserRecord = useMemo(() => {
    if (!googleSession?.email) return null;
    const targetEmail = googleSession.email.trim().toLowerCase();
    return users.find((u) => u.email.toLowerCase() === targetEmail) || null;
  }, [users, googleSession]);

  // Any signed-in & registered Google user gets their own personalized Attendee Portal
  const currentAttendee = currentGoogleUserRecord;

  // Only Google Accounts designated with role === 'admin' can access the Admin Console
  const currentAdmin =
    currentGoogleUserRecord?.role === 'admin' ? currentGoogleUserRecord : null;

  const currentUser =
    activePortal === 'admin' ? currentAdmin : currentAttendee;

  const isDark = branding.colorMode !== 'light';
  const cardClass = isDark
    ? `bg-[#101e42]/95 text-slate-50 shadow-xl backdrop-blur-md ${
        adaHighContrast ? 'border-2 border-amber-300' : 'border border-sky-200/25'
      }`
    : `bg-white text-slate-950 shadow-md ${
        adaHighContrast ? 'border-2 border-slate-900' : 'border border-slate-300'
      }`;
  const subtleCardClass = isDark
    ? `bg-[#091229]/95 text-slate-100 ${
        adaHighContrast ? 'border-2 border-sky-200/70' : 'border border-sky-200/20'
      }`
    : `bg-slate-100 text-slate-950 ${
        adaHighContrast ? 'border-2 border-slate-800' : 'border border-slate-300'
      }`;

  // --------------------------------------------------------------------------
  // GOOGLE ACCOUNT AUTHENTICATION & PERSONALIZED ONBOARDING
  // --------------------------------------------------------------------------

  const handleOpenPortal = (targetPortal) => {
    if (targetPortal === 'public') {
      setActivePortal('public');
      return;
    }
    if (targetPortal === 'attendee') {
      if (currentAttendee) {
        setActivePortal('attendee');
      } else if (googleSession) {
        setPendingGoogleOnboarding({ ...googleSession, requestedPortal: 'attendee' });
      } else {
        setGoogleAuthModalMode('attendee');
      }
      return;
    }
    if (targetPortal === 'admin') {
      if (currentAdmin) {
        setActivePortal('admin');
      } else {
        setGoogleAuthModalMode('admin');
      }
    }
  };

  const handleGoogleAuthSuccess = (googleProfile, mode = 'attendee') => {
    const cleanEmail = (googleProfile.email || '').trim().toLowerCase();
    if (!cleanEmail) {
      showToast('A valid Google Account email is required.', 'error');
      return false;
    }

    const normalizedGoogle = {
      uid: googleProfile.uid || `google-${Date.now()}`,
      email: cleanEmail,
      displayName:
        (googleProfile.displayName || '').trim() ||
        (cleanEmail === PRIMARY_ADMIN_EMAIL
          ? PRIMARY_ADMIN_NAME
          : cleanEmail.split('@')[0].replace(/[._-]+/g, ' ')),
      photoURL: googleProfile.photoURL || ''
    };

    const isPrimaryAdmin = cleanEmail === PRIMARY_ADMIN_EMAIL;
    const existingUser = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (existingUser || isPrimaryAdmin) {
      const baseUser = existingUser || {
        ...DEFAULT_USERS[0],
        name: googleProfile.displayName?.trim() || PRIMARY_ADMIN_NAME,
        email: PRIMARY_ADMIN_EMAIL
      };
      const updatedUser = {
        ...baseUser,
        role: isPrimaryAdmin ? 'admin' : baseUser.role,
        googleUid: normalizedGoogle.uid,
        photoURL: normalizedGoogle.photoURL || baseUser.photoURL || '',
        authProvider: 'google.com',
        googleVerified: true,
        lastLoginAt: new Date().toISOString()
      };

      // Sync Google identity details onto their conference profile + People_Users Sheet Tab
      setUsers((prev) =>
        existingUser
          ? prev.map((u) => (u.id === existingUser.id ? updatedUser : u))
          : [updatedUser, ...prev]
      );
      dispatchSheetMutation('upsertRow', {
        tab: 'People_Users',
        keyColumn: 'User_ID',
        secondaryEmailMatch: true,
        rowObj: serializeUserToSheetRow(updatedUser)
      });

      setGoogleSession(normalizedGoogle);
      setGoogleAuthModalMode(null);

      if (mode === 'admin') {
        if (updatedUser.role !== 'admin') {
          showToast(
            `Signed in as ${updatedUser.email}, which is an Attendee account without CCISD Admin privileges.`,
            'error'
          );
          setActivePortal('attendee');
          setAttendeeTab('my-schedule');
          return false;
        }
        setActivePortal('admin');
        showToast(`Signed in with Google to CCISD Admin Console (${updatedUser.email}).`);
        return true;
      }

      setActivePortal('attendee');
      if (pendingAttendeeTab) {
        setAttendeeTab(pendingAttendeeTab);
        setPendingAttendeeTab(null);
      } else {
        setAttendeeTab('my-schedule');
      }
      showToast(
        `Signed in with Google as ${updatedUser.name} (${updatedUser.email}). Loaded your personal schedule!`
      );
      return true;
    }

    // Brand-new Google Account user!
    if (mode === 'admin') {
      showToast(
        `${cleanEmail} is not an authorized CCISD Admin Google account. Complete your profile below if you would like to join as an Attendee.`,
        'warning'
      );
    }

    setGoogleSession(normalizedGoogle);
    setGoogleAuthModalMode(null);
    setPendingGoogleOnboarding({ ...normalizedGoogle, requestedPortal: 'attendee' });
    return true;
  };

  // Complete first-time profile onboarding for a newly authenticated Google user
  const handleCompleteGoogleOnboarding = ({ name, district, customResponses }) => {
    if (!pendingGoogleOnboarding?.email) return;

    const cleanEmail = pendingGoogleOnboarding.email.trim().toLowerCase();
    const confirmedCount = users.filter((u) => u.status === 'confirmed').length;
    const isWaitlisted = confirmedCount >= Number(branding.overallCapacity || 400);

    const newUser = {
      id: `usr-${Date.now()}`,
      name: (name || pendingGoogleOnboarding.displayName || 'Educator').trim(),
      email: cleanEmail,
      role: 'attendee',
      district,
      authProvider: 'google.com',
      googleUid: pendingGoogleOnboarding.uid,
      photoURL: pendingGoogleOnboarding.photoURL || '',
      googleVerified: true,
      status: isWaitlisted ? 'waitlisted' : 'confirmed',
      registeredAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      customResponses
    };

    setUsers((prev) => [...prev, newUser]);
    dispatchSheetMutation('upsertRow', {
      tab: 'People_Users',
      keyColumn: 'User_ID',
      secondaryEmailMatch: true,
      rowObj: serializeUserToSheetRow(newUser)
    });
    setPendingGoogleOnboarding(null);
    setRegistrationConfirmation(newUser);
    showToast(
      isWaitlisted
        ? 'Conference capacity reached — your Google account has been added to the Waitlist.'
        : `Google profile saved to Google Sheets! Welcome, ${newUser.name}.`
    );
  };

  // Allow logged-in Google attendee to update their own profile details
  const handleUpdateOwnProfile = ({ name, district, customResponses }) => {
    if (!currentAttendee) return;
    const updatedUser = {
      ...currentAttendee,
      name: name.trim() || currentAttendee.name,
      district: district || currentAttendee.district,
      customResponses: customResponses || currentAttendee.customResponses
    };
    setUsers((prev) =>
      prev.map((u) => (u.id === currentAttendee.id ? updatedUser : u))
    );
    dispatchSheetMutation('upsertRow', {
      tab: 'People_Users',
      keyColumn: 'User_ID',
      secondaryEmailMatch: true,
      rowObj: serializeUserToSheetRow(updatedUser)
    });
    showToast('Saved changes to your personal conference profile.');
  };

  const handleSignOutGoogle = () => {
    setGoogleSession(null);
    setPendingGoogleOnboarding(null);
    setActivePortal('public');
    showToast('Signed out of your Google Account.', 'info');
  };

  // Bottom quick-menu handler optimized for mobile & tablet navigation
  const handleQuickNav = (target) => {
    if (target === 'home') {
      setActivePortal('public');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (target === 'schedule') {
      if (currentAttendee) {
        setActivePortal('attendee');
        setAttendeeTab('agenda');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setActivePortal('public');
        setTimeout(() => {
          const el = document.getElementById('public-schedule');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
      return;
    }

    if (target === 'checkin') {
      if (currentAttendee) {
        setActivePortal('attendee');
        setAttendeeTab('code-checkin');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setPendingAttendeeTab('code-checkin');
        setGoogleAuthModalMode('attendee');
        showToast('Sign in with your Google Account to enter your 6-character check-in code.', 'info');
      }
      return;
    }

    if (target === 'my-schedule') {
      if (currentAttendee) {
        setActivePortal('attendee');
        setAttendeeTab('my-schedule');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setPendingAttendeeTab('my-schedule');
        setGoogleAuthModalMode('attendee');
        showToast('Sign in with your Google Account to view your personal schedule.', 'info');
      }
      return;
    }

    if (target === 'guide') {
      if (currentAttendee) {
        setActivePortal('attendee');
        setAttendeeTab('guide');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setActivePortal('public');
        setTimeout(() => {
          const el = document.getElementById('public-venue-guide');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    }
  };

  // --------------------------------------------------------------------------
  // SESSION TRACKS MANAGEMENT (ADD, RENAME, DELETE -> SYNCED TO `Tracks` TAB)
  // --------------------------------------------------------------------------

  const handleAddTrack = (trackName) => {
    const clean = (trackName || '').trim();
    if (!clean) return;
    if (sessionTracks.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      showToast('That track name already exists.', 'warning');
      return;
    }
    const nextOrder = sessionTracks.length + 1;
    setSessionTracks((prev) => [...prev, clean]);
    dispatchSheetMutation('upsertRow', {
      tab: 'Tracks',
      keyColumn: 'Track_Name',
      rowObj: {
        Track_ID: `trk-${Date.now()}`,
        Track_Name: clean,
        Sort_Order: nextOrder,
        Active: 'TRUE'
      }
    });
    showToast(`Added track "${clean}".`);
  };

  const handleRenameTrack = (oldName, newName) => {
    const clean = (newName || '').trim();
    if (!clean || clean === oldName) return;
    if (
      sessionTracks.some(
        (t) => t.toLowerCase() === clean.toLowerCase() && t.toLowerCase() !== oldName.toLowerCase()
      )
    ) {
      showToast('Another track already uses that name.', 'error');
      return;
    }
    setSessionTracks((prev) => prev.map((t) => (t === oldName ? clean : t)));
    setSessions((prev) => prev.map((s) => (s.track === oldName ? { ...s, track: clean } : s)));
    dispatchSheetMutation('renameTrack', { oldName, newName: clean });
    showToast(`Renamed track "${oldName}" to "${clean}".`);
  };

  const handleDeleteTrack = (trackName) => {
    if (sessionTracks.length <= 1) {
      showToast('At least one conference track must remain.', 'warning');
      return;
    }
    const fallbackTrack = sessionTracks.find((t) => t !== trackName) || 'General';
    setSessionTracks((prev) => prev.filter((t) => t !== trackName));
    setSessions((prev) =>
      prev.map((s) => (s.track === trackName ? { ...s, track: fallbackTrack } : s))
    );
    dispatchSheetMutation('deleteTrack', { trackName, fallbackTrack });
    showToast(`Removed track "${trackName}". Sessions moved to "${fallbackTrack}".`, 'info');
  };

  // --------------------------------------------------------------------------
  // SESSION RSVP & ADMIN MANUAL USER ASSIGNMENT (`Schedules_RSVPs` TAB)
  // --------------------------------------------------------------------------

  const handleToggleSessionRsvp = (sessionId, targetUserId = currentAttendee?.id) => {
    if (!targetUserId) {
      setGoogleAuthModalMode('attendee');
      showToast('Sign in with your Google Account to save sessions to your personal schedule.', 'info');
      return;
    }

    const userObj = users.find((u) => u.id === targetUserId) || currentAttendee;
    const session = resolvedSessions.find((s) => s.id === sessionId);
    if (!session || !userObj) return;

    const existing = rsvps.find(
      (r) => recordBelongsToUser(r, userObj) && r.sessionId === sessionId
    );
    if (existing) {
      setRsvps((prev) =>
        prev.filter((r) => !(recordBelongsToUser(r, userObj) && r.sessionId === sessionId))
      );
      dispatchSheetMutation('deleteRow', {
        tab: 'Schedules_RSVPs',
        match: existing.id
          ? { RSVP_ID: existing.id }
          : { Google_Email: userObj.email, Session_ID: sessionId }
      });
      showToast(`Removed "${session.title}" from your personal schedule.`, 'info');
      return;
    }

    const userConfirmedSessionIds = rsvps
      .filter((r) => recordBelongsToUser(r, userObj) && r.status === 'confirmed')
      .map((r) => r.sessionId);
    const conflictingSession = resolvedSessions.find(
      (s) => userConfirmedSessionIds.includes(s.id) && s.timeSlot === session.timeSlot
    );

    const roomConfirmedCount = rsvps.filter(
      (r) => r.sessionId === sessionId && r.status === 'confirmed'
    ).length;
    const rsvpStatus = roomConfirmedCount >= Number(session.capacity || 999) ? 'waitlisted' : 'confirmed';
    const rsvpId = `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

    setRsvps((prev) => [
      ...prev,
      {
        id: rsvpId,
        userId: userObj.id,
        googleEmail: userObj.email.toLowerCase(),
        attendeeName: userObj.name,
        sessionId,
        status: rsvpStatus,
        assignedBy: 'Self'
      }
    ]);

    dispatchSheetMutation('upsertRow', {
      tab: 'Schedules_RSVPs',
      keyColumn: 'RSVP_ID',
      rowObj: {
        RSVP_ID: rsvpId,
        User_ID: userObj.id,
        Google_Email: userObj.email.toLowerCase(),
        Attendee_Name: userObj.name,
        Session_ID: session.id,
        Session_Title: session.title,
        Time_Slot: session.timeSlot,
        Room_Name: session.room,
        RSVP_Status: rsvpStatus,
        Assigned_By: 'Self',
        Updated_At: new Date().toISOString()
      }
    });

    if (rsvpStatus === 'waitlisted') {
      showToast(`Room full — added to waitlist for "${session.title}".`, 'warning');
    } else if (conflictingSession) {
      showToast(
        `Added "${session.title}" (Note: overlaps ${session.timeSlot} with "${conflictingSession.title}").`,
        'warning'
      );
    } else {
      showToast(`Saved "${session.title}" to your personal schedule!`);
    }
  };

  const handleAdminAssignSession = (userId, sessionId) => {
    if (!userId || !sessionId) return;
    const user = users.find((u) => u.id === userId);
    const session = resolvedSessions.find((s) => s.id === sessionId);
    if (!user || !session) return;

    const existing = rsvps.find(
      (r) => recordBelongsToUser(r, user) && r.sessionId === sessionId
    );
    if (existing) {
      if (existing.status !== 'confirmed') {
        const promotedId = existing.id || `rsvp-${Date.now()}`;
        setRsvps((prev) =>
          prev.map((r) =>
            recordBelongsToUser(r, user) && r.sessionId === sessionId
              ? { ...r, id: promotedId, status: 'confirmed', assignedBy: 'Admin' }
              : r
          )
        );
        dispatchSheetMutation('upsertRow', {
          tab: 'Schedules_RSVPs',
          keyColumn: 'RSVP_ID',
          rowObj: {
            RSVP_ID: promotedId,
            User_ID: user.id,
            Google_Email: user.email.toLowerCase(),
            Attendee_Name: user.name,
            Session_ID: session.id,
            Session_Title: session.title,
            Time_Slot: session.timeSlot,
            Room_Name: session.room,
            RSVP_Status: 'confirmed',
            Assigned_By: 'Admin',
            Updated_At: new Date().toISOString()
          }
        });
        showToast(`Promoted ${user.name} to confirmed seat in "${session.title}".`);
      } else {
        showToast(`${user.name} is already assigned to "${session.title}".`, 'info');
      }
      return;
    }

    const rsvpId = `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    setRsvps((prev) => [
      ...prev,
      {
        id: rsvpId,
        userId: user.id,
        googleEmail: user.email.toLowerCase(),
        attendeeName: user.name,
        sessionId,
        status: 'confirmed',
        assignedBy: 'Admin'
      }
    ]);
    dispatchSheetMutation('upsertRow', {
      tab: 'Schedules_RSVPs',
      keyColumn: 'RSVP_ID',
      rowObj: {
        RSVP_ID: rsvpId,
        User_ID: user.id,
        Google_Email: user.email.toLowerCase(),
        Attendee_Name: user.name,
        Session_ID: session.id,
        Session_Title: session.title,
        Time_Slot: session.timeSlot,
        Room_Name: session.room,
        RSVP_Status: 'confirmed',
        Assigned_By: 'Admin',
        Updated_At: new Date().toISOString()
      }
    });
    showToast(`Assigned ${user.name} (${user.email}) to "${session.title}".`);
  };

  const handleAdminRemoveSessionAssignment = (userId, sessionId) => {
    const user = users.find((u) => u.id === userId);
    const session = resolvedSessions.find((s) => s.id === sessionId);
    const existing = rsvps.find(
      (r) => (user ? recordBelongsToUser(r, user) : r.userId === userId) && r.sessionId === sessionId
    );
    setRsvps((prev) =>
      prev.filter(
        (r) => !((user ? recordBelongsToUser(r, user) : r.userId === userId) && r.sessionId === sessionId)
      )
    );
    dispatchSheetMutation('deleteRow', {
      tab: 'Schedules_RSVPs',
      match: existing?.id
        ? { RSVP_ID: existing.id }
        : user?.email
        ? { Google_Email: user.email.toLowerCase(), Session_ID: sessionId }
        : { User_ID: userId, Session_ID: sessionId }
    });
    showToast(`Unassigned ${user?.name || 'Attendee'} from "${session?.title || 'session'}".`, 'info');
  };

  // --------------------------------------------------------------------------
  // 6-CHARACTER SESSION CODE CHECK-IN (`CheckIns` TAB)
  // --------------------------------------------------------------------------

  const handleAttendeeTypedCodeCheckIn = (sessionId, typedCode) => {
    if (!currentAttendee) {
      setGoogleAuthModalMode('attendee');
      showToast('Please sign in with your Google Account first.', 'error');
      return false;
    }

    const session = resolvedSessions.find((s) => s.id === sessionId);
    if (!session) {
      showToast('Please select a valid session.', 'error');
      return false;
    }

    const cleanTyped = (typedCode || '').trim().toUpperCase();
    if (!cleanTyped) {
      showToast('Please type the 6-character session code to check in.', 'warning');
      return false;
    }

    if (cleanTyped !== (session.code || '').trim().toUpperCase()) {
      showToast(
        `Code "${cleanTyped}" does not match "${session.title}". Please verify the 6-character code shown in the room.`,
        'error'
      );
      return false;
    }

    const existing = checkins.find(
      (c) => recordBelongsToUser(c, currentAttendee) && c.sessionId === session.id
    );
    if (existing) {
      showToast(`You are already checked into "${session.title}".`, 'info');
      return true;
    }

    const nowIso = new Date().toISOString();
    const newCheckin = {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: currentAttendee.id,
      googleEmail: currentAttendee.email.toLowerCase(),
      attendeeName: currentAttendee.name,
      sessionId: session.id,
      timestamp: nowIso,
      method: 'Typed Session Code'
    };

    setCheckins((prev) => [newCheckin, ...prev]);
    dispatchSheetMutation('upsertRow', {
      tab: 'CheckIns',
      keyColumn: 'CheckIn_ID',
      rowObj: {
        CheckIn_ID: newCheckin.id,
        Timestamp: nowIso,
        User_ID: currentAttendee.id,
        Google_Email: currentAttendee.email.toLowerCase(),
        Attendee_Name: currentAttendee.name,
        School_District: currentAttendee.district,
        MOECS_PIC_Number: currentAttendee.customResponses?.picNumber || '',
        Session_ID: session.id,
        Session_Title: session.title,
        Session_Code_6Char: session.code,
        Time_Slot: session.timeSlot,
        Room_Name: session.room,
        Verification_Method: 'Typed Session Code'
      }
    });

    if (!rsvps.some((r) => recordBelongsToUser(r, currentAttendee) && r.sessionId === session.id)) {
      const rsvpId = `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setRsvps((prev) => [
        ...prev,
        {
          id: rsvpId,
          userId: currentAttendee.id,
          googleEmail: currentAttendee.email.toLowerCase(),
          attendeeName: currentAttendee.name,
          sessionId: session.id,
          status: 'confirmed',
          assignedBy: 'Self'
        }
      ]);
      dispatchSheetMutation('upsertRow', {
        tab: 'Schedules_RSVPs',
        keyColumn: 'RSVP_ID',
        rowObj: {
          RSVP_ID: rsvpId,
          User_ID: currentAttendee.id,
          Google_Email: currentAttendee.email.toLowerCase(),
          Attendee_Name: currentAttendee.name,
          Session_ID: session.id,
          Session_Title: session.title,
          Time_Slot: session.timeSlot,
          Room_Name: session.room,
          RSVP_Status: 'confirmed',
          Assigned_By: 'Self',
          Updated_At: nowIso
        }
      });
    }

    showToast(`Checked into "${session.title}" under ${currentAttendee.email}!`);
    return true;
  };

  const handleAdminToggleCheckIn = (userId, sessionId) => {
    const session = resolvedSessions.find((s) => s.id === sessionId);
    const user = users.find((u) => u.id === userId);
    if (!session || !user) return;

    const existing = checkins.find(
      (c) => recordBelongsToUser(c, user) && c.sessionId === sessionId
    );
    if (existing) {
      setCheckins((prev) =>
        prev.filter((c) => !(recordBelongsToUser(c, user) && c.sessionId === sessionId))
      );
      dispatchSheetMutation('deleteRow', {
        tab: 'CheckIns',
        match: existing.id
          ? { CheckIn_ID: existing.id }
          : { Google_Email: user.email.toLowerCase(), Session_ID: sessionId }
      });
      showToast(`Removed check-in for ${user.name}.`, 'info');
      return;
    }

    const nowIso = new Date().toISOString();
    const newCheckin = {
      id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: user.id,
      googleEmail: user.email.toLowerCase(),
      attendeeName: user.name,
      sessionId,
      timestamp: nowIso,
      method: 'Admin Backend Check-In'
    };

    setCheckins((prev) => [newCheckin, ...prev]);
    dispatchSheetMutation('upsertRow', {
      tab: 'CheckIns',
      keyColumn: 'CheckIn_ID',
      rowObj: {
        CheckIn_ID: newCheckin.id,
        Timestamp: nowIso,
        User_ID: user.id,
        Google_Email: user.email.toLowerCase(),
        Attendee_Name: user.name,
        School_District: user.district,
        MOECS_PIC_Number: user.customResponses?.picNumber || '',
        Session_ID: session.id,
        Session_Title: session.title,
        Session_Code_6Char: session.code,
        Time_Slot: session.timeSlot,
        Room_Name: session.room,
        Verification_Method: 'Admin Backend Check-In'
      }
    });

    if (!rsvps.some((r) => recordBelongsToUser(r, user) && r.sessionId === sessionId)) {
      const rsvpId = `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      setRsvps((prev) => [
        ...prev,
        {
          id: rsvpId,
          userId: user.id,
          googleEmail: user.email.toLowerCase(),
          attendeeName: user.name,
          sessionId,
          status: 'confirmed',
          assignedBy: 'Admin'
        }
      ]);
      dispatchSheetMutation('upsertRow', {
        tab: 'Schedules_RSVPs',
        keyColumn: 'RSVP_ID',
        rowObj: {
          RSVP_ID: rsvpId,
          User_ID: user.id,
          Google_Email: user.email.toLowerCase(),
          Attendee_Name: user.name,
          Session_ID: session.id,
          Session_Title: session.title,
          Time_Slot: session.timeSlot,
          Room_Name: session.room,
          RSVP_Status: 'confirmed',
          Assigned_By: 'Admin',
          Updated_At: nowIso
        }
      });
    }
    showToast(`Checked in ${user.name} for "${session.title}".`);
  };

  const handleResetDemoData = () => {
    setBranding(DEFAULT_BRANDING);
    setSessionTracks(DEFAULT_TRACKS);
    setSpeakers(DEFAULT_SPEAKERS);
    setFormFields(DEFAULT_FORM_FIELDS);
    setSessions(DEFAULT_SESSIONS);
    setUsers(DEFAULT_USERS);
    setRsvps(DEFAULT_RSVPS);
    setCheckins(DEFAULT_CHECKINS);
    setAnnouncements(DEFAULT_ANNOUNCEMENTS);
    setFloorRooms(DEFAULT_FLOOR_ROOMS);
    setEventGuide(DEFAULT_EVENT_GUIDE);
    setEngagement(DEFAULT_ENGAGEMENT);
    setConfirmResetModal(false);
    showToast('Reset local conference state to CCISD defaults.', 'info');
  };

  const urgentAnnouncement = useMemo(
    () => announcements.find((a) => a.urgent),
    [announcements]
  );

  return (
    <div
      style={{
        backgroundColor: isDark ? branding.primaryBg : '#f8fafc',
        color: isDark ? '#f8fafc' : '#0f172a',
        fontSize: adaLargeText ? '108%' : undefined
      }}
      className={`min-h-screen flex flex-col font-sans antialiased transition-colors duration-300 ${
        adaLargeText ? 'tracking-wide' : ''
      }`}
    >
      {/* ADA / WCAG Skip Navigation Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-amber-300 focus:text-slate-950 focus:font-black focus:shadow-2xl"
      >
        Skip to main conference content
      </a>

      {/* ====================================================================
          TOP NAVIGATION & GOOGLE ACCOUNT IDENTITY BAR
      ==================================================================== */}
      <header className="sticky top-0 z-40 border-b border-sky-200/25 bg-[#070e22]/95 backdrop-blur-md text-slate-50 print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo + Title */}
          <button
            type="button"
            onClick={() => handleQuickNav('home')}
            aria-label={`${branding.title} — Return to Conference Home`}
            className="flex items-center gap-2.5 sm:gap-3 text-left group min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <CCISDEmblem
              customLogo={branding.logoDataUrl}
              logoShape={branding.logoShape}
              logoLightBg={branding.logoLightBg}
              size={42}
            />
            <div className="min-w-0">
              <div
                style={{ color: '#fde047' }}
                className="text-xs sm:text-sm font-black tracking-wider uppercase leading-tight truncate"
              >
                {branding.title}
              </div>
              <div className="text-xs text-slate-200 font-semibold truncate">
                {branding.subtitle} • {branding.dateDisplay}
              </div>
            </div>
          </button>

          {/* Portal Navigation, Live Google Sheets Status, Google Account Pill & ADA Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs shrink-0">
            {sheetWebAppUrl && (
              <button
                type="button"
                onClick={() => pullFullGoogleWorkbook(sheetWebAppUrl, false)}
                title={
                  sheetLastSyncedAt
                    ? `Google Sheets DB (${sheetSyncStatus}) — Last synced ${new Date(
                        sheetLastSyncedAt
                      ).toLocaleTimeString()}. Click to force sync.`
                    : 'Google Sheets Live Sync Status'
                }
                className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border font-bold transition ${
                  sheetSyncStatus === 'live'
                    ? 'bg-emerald-950/90 border-emerald-400/50 text-emerald-200'
                    : sheetSyncStatus === 'syncing' || sheetSyncStatus === 'connecting'
                    ? 'bg-sky-950/90 border-sky-400/50 text-sky-200'
                    : 'bg-rose-950/90 border-rose-400/50 text-rose-200'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>
                  {sheetSyncStatus === 'syncing'
                    ? `Saving (${pendingWritesCount})...`
                    : sheetSyncStatus === 'connecting'
                    ? 'Syncing Sheet...'
                    : sheetSyncStatus === 'live'
                    ? 'Sheet Live'
                    : 'Sheet Error'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAdaLargeText((prev) => !prev)}
              aria-pressed={adaLargeText}
              title="Toggle Larger Text Size (ADA Accessibility)"
              className={`px-2.5 py-1.5 rounded-xl font-extrabold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                adaLargeText
                  ? 'bg-amber-300 text-slate-950 border-amber-200'
                  : 'bg-slate-900 border-slate-600 text-slate-100 hover:bg-slate-800'
              }`}
            >
              A+
            </button>
            <button
              type="button"
              onClick={() => setAdaHighContrast((prev) => !prev)}
              aria-pressed={adaHighContrast}
              title="Toggle High-Contrast Borders & Outlines (ADA Accessibility)"
              className={`hidden sm:inline-flex px-2.5 py-1.5 rounded-xl font-bold border transition items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                adaHighContrast
                  ? 'bg-amber-300 text-slate-950 border-amber-200 font-extrabold'
                  : 'bg-slate-900 border-slate-600 text-slate-100 hover:bg-slate-800'
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Contrast
            </button>

            <button
              type="button"
              onClick={() => handleOpenPortal('public')}
              className={`hidden md:flex px-3 py-1.5 rounded-xl font-bold transition items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                activePortal === 'public'
                  ? 'bg-sky-300 text-slate-950 font-extrabold shadow-sm'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600'
              }`}
            >
              <Compass className="w-3.5 h-3.5" /> Conference Site
            </button>

            {currentAttendee ? (
              <button
                type="button"
                onClick={() => {
                  setActivePortal('attendee');
                }}
                className={`pl-1.5 pr-3 py-1 rounded-xl font-bold transition flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                  activePortal === 'attendee'
                    ? 'bg-emerald-300 text-slate-950 font-extrabold shadow-sm'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600'
                }`}
                title={`Signed in with Google as ${currentAttendee.email}`}
              >
                <GoogleUserAvatar user={currentAttendee} size={28} showGoogleBadge={true} />
                <span className="hidden sm:inline max-w-[140px] truncate">
                  {currentAttendee.name.split(' ')[0]}’s Schedule
                </span>
                <span className="sm:hidden">My Hub</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setGoogleAuthModalMode('attendee')}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-extrabold shadow-sm transition flex items-center gap-2 border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <GoogleLogoSVG className="w-4 h-4" />
                <span className="hidden sm:inline">Sign in with Google</span>
                <span className="sm:hidden">Google Sign In</span>
              </button>
            )}

            <div className="h-4 w-px bg-slate-600 mx-0.5 hidden sm:block" />

            <button
              type="button"
              onClick={() => handleOpenPortal('admin')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                activePortal === 'admin'
                  ? 'bg-amber-300 text-slate-950 font-extrabold shadow-sm'
                  : 'bg-slate-900 border border-sky-300/40 hover:bg-slate-800 text-slate-100'
              }`}
              title="CCISD Admin Backend (Google Admin Login)"
              aria-label={currentAdmin ? 'CCISD Admin Panel' : 'CCISD Admin Google Login'}
            >
              <Shield className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">
                {currentAdmin ? 'Admin Console' : 'Admin'}
              </span>
            </button>

            {googleSession && (
              <button
                type="button"
                onClick={handleSignOutGoogle}
                className="p-2 rounded-xl bg-rose-900/80 border border-rose-300/50 text-rose-100 hover:bg-rose-800 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                title={`Sign out of Google Account (${googleSession.email})`}
                aria-label="Sign out of Google Account"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Urgent Broadcast Banner */}
      {branding.showAnnouncements && urgentAnnouncement && (
        <div
          role="region"
          aria-label="Important Conference Announcement"
          className="bg-amber-300 text-slate-950 border-b border-slate-950/20 px-4 py-2.5 text-xs sm:text-sm font-bold"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 shrink-0 text-slate-950" />
              <span>
                <strong className="font-black">{urgentAnnouncement.title}:</strong>{' '}
                {urgentAnnouncement.message}
              </span>
            </div>
            <span className="text-xs uppercase tracking-wider font-black px-2.5 py-0.5 rounded bg-slate-950 text-amber-200 shrink-0 hidden md:inline">
              {urgentAnnouncement.audience}
            </span>
          </div>
        </div>
      )}

      {/* Accessible Live-Region Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-5 z-50 sm:max-w-md"
        >
          <div
            className={`px-4 py-3 rounded-2xl shadow-2xl border-2 text-xs sm:text-sm font-bold flex items-center gap-2.5 ${
              toast.type === 'error'
                ? 'bg-rose-950 border-rose-300 text-white'
                : toast.type === 'warning'
                ? 'bg-amber-950 border-amber-300 text-white'
                : 'bg-emerald-950 border-emerald-300 text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0 text-amber-300" />
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-auto p-1 rounded-lg hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          MAIN ACTIVE PORTAL CONTENT
      ==================================================================== */}
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {activePortal === 'public' && (
          <PublicMicrosite
            branding={branding}
            isDark={isDark}
            cardClass={cardClass}
            subtleCardClass={subtleCardClass}
            sessionTracks={sessionTracks}
            sessions={resolvedSessions}
            rsvps={rsvps}
            checkins={checkins}
            users={users}
            announcements={announcements}
            floorRooms={floorRooms}
            eventGuide={eventGuide}
            currentAttendee={currentAttendee}
            onOpenGoogleSignIn={() => setGoogleAuthModalMode('attendee')}
            onOpenAttendeePortal={() => {
              setActivePortal('attendee');
              setAttendeeTab('my-schedule');
            }}
            onToggleRsvp={(sesId) => handleToggleSessionRsvp(sesId, currentAttendee?.id)}
            onSelectSession={(s) => setActiveSessionDetail(s)}
          />
        )}

        {activePortal === 'attendee' && (
          currentAttendee ? (
            <AttendeePortal
              branding={branding}
              sessionTracks={sessionTracks}
              isDark={isDark}
              cardClass={cardClass}
              subtleCardClass={subtleCardClass}
              currentUser={currentAttendee}
              formFields={formFields}
              attendeeTab={attendeeTab}
              setAttendeeTab={setAttendeeTab}
              attendeeTimeSlotFilter={attendeeTimeSlotFilter}
              setAttendeeTimeSlotFilter={setAttendeeTimeSlotFilter}
              sessions={resolvedSessions}
              rsvps={rsvps}
              checkins={checkins}
              engagement={engagement}
              floorRooms={floorRooms}
              eventGuide={eventGuide}
              onToggleRsvp={(sesId) => handleToggleSessionRsvp(sesId, currentAttendee.id)}
              onTypedCodeCheckIn={handleAttendeeTypedCodeCheckIn}
              onUpdateOwnProfile={handleUpdateOwnProfile}
              onSwitchGoogleAccount={() => setGoogleAuthModalMode('attendee')}
              onSelectSession={(s) => setActiveSessionDetail(s)}
              onLogout={handleSignOutGoogle}
              showToast={showToast}
            />
          ) : (
            <div className="max-w-md mx-auto px-4 py-16 text-center space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-white shadow-xl mx-auto flex items-center justify-center">
                <GoogleLogoSVG className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black">Google Account Sign-In Required</h2>
              <p className="text-sm opacity-85 leading-relaxed">
                Sign in with your school or personal Google Account to view your unique profile, build your personal conference schedule, and enter 6-character session check-in codes.
              </p>
              <button
                type="button"
                onClick={() => setGoogleAuthModalMode('attendee')}
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 font-black text-sm shadow-xl inline-flex items-center gap-2.5"
              >
                <GoogleLogoSVG className="w-5 h-5" /> Continue with Google
              </button>
            </div>
          )
        )}

        {activePortal === 'admin' && (
          currentAdmin ? (
            <AdminBackend
              branding={branding}
              setBranding={setBranding}
              sessionTracks={sessionTracks}
              onAddTrack={handleAddTrack}
              onRenameTrack={handleRenameTrack}
              onDeleteTrack={handleDeleteTrack}
              speakers={speakers}
              setSpeakers={setSpeakers}
              isDark={isDark}
              cardClass={cardClass}
              subtleCardClass={subtleCardClass}
              currentAdmin={currentAdmin}
              adminTab={adminTab}
              setAdminTab={setAdminTab}
              formFields={formFields}
              setFormFields={setFormFields}
              sessions={resolvedSessions}
              rawSessions={sessions}
              setSessions={setSessions}
              users={users}
              setUsers={setUsers}
              rsvps={rsvps}
              setRsvps={setRsvps}
              onAdminAssignSession={handleAdminAssignSession}
              onAdminRemoveSessionAssignment={handleAdminRemoveSessionAssignment}
              checkins={checkins}
              setCheckins={setCheckins}
              onAdminToggleCheckIn={handleAdminToggleCheckIn}
              onOpenRoomCodeSheet={(s) => setRoomCodeSheetSession(s)}
              onSelectSession={(s) => setActiveSessionDetail(s)}
              floorRooms={floorRooms}
              setFloorRooms={setFloorRooms}
              eventGuide={eventGuide}
              setEventGuide={setEventGuide}
              announcements={announcements}
              setAnnouncements={setAnnouncements}
              engagement={engagement}
              setEngagement={setEngagement}
              sheetWebAppUrl={sheetWebAppUrl}
              sheetSyncStatus={sheetSyncStatus}
              sheetVersion={sheetVersion}
              sheetLastSyncedAt={sheetLastSyncedAt}
              sheetSyncError={sheetSyncError}
              pendingWritesCount={pendingWritesCount}
              autoPollEnabled={autoPollEnabled}
              setAutoPollEnabled={setAutoPollEnabled}
              onSaveSheetWebAppUrl={handleSaveSheetWebAppUrl}
              onForceSyncSheet={() => pullFullGoogleWorkbook(sheetWebAppUrl, false)}
              onInitializeRemoteWorkbook={handleInitializeRemoteWorkbook}
              dispatchSheetMutation={dispatchSheetMutation}
              serializeUserToSheetRow={serializeUserToSheetRow}
              onOpenResetModal={() => setConfirmResetModal(true)}
              onSwitchGoogleAccount={() => setGoogleAuthModalMode('admin')}
              onLogout={handleSignOutGoogle}
              showToast={showToast}
            />
          ) : (
            <div className="max-w-md mx-auto px-4 py-16 text-center space-y-5">
              <Shield className="w-12 h-12 mx-auto text-amber-400" />
              <h2 className="text-2xl font-black">CCISD Admin Google Authentication</h2>
              {currentAttendee ? (
                <p className="text-sm opacity-85 leading-relaxed">
                  You are currently signed in as <strong>{currentAttendee.email}</strong> (Attendee). Switch to an authorized CCISD Admin Google Account to open the Admin Console.
                </p>
              ) : (
                <p className="text-sm opacity-85 leading-relaxed">
                  Sign in with an authorized CCISD Administrator Google Account to manage registrations, tracks, session assignments, check-ins, and branding.
                </p>
              )}
              <button
                type="button"
                onClick={() => setGoogleAuthModalMode('admin')}
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 font-black text-sm shadow-xl inline-flex items-center gap-2.5"
              >
                <GoogleLogoSVG className="w-5 h-5" /> Sign in with Google (Admin)
              </button>
            </div>
          )
        )}
      </main>

      {/* ====================================================================
          FOOTER
      ==================================================================== */}
      <footer className="border-t border-indigo-400/20 bg-slate-950/90 text-slate-400 pt-8 pb-28 lg:pb-24 px-4 text-xs mt-12 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CCISDEmblem
              customLogo={branding.logoDataUrl}
              logoShape={branding.logoShape}
              logoLightBg={branding.logoLightBg}
              size={38}
            />
            <div>
              <div className="font-bold text-slate-200">
                Copper Country Intermediate School District
              </div>
              <div>Supporting a Lifetime of Learning • {branding.venueName}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => setActivePortal('public')} className="hover:text-white">
              Public Microsite
            </button>
            <button onClick={() => handleOpenPortal('attendee')} className="hover:text-white">
              {currentAttendee ? 'My Google Schedule' : 'Google Sign-In'}
            </button>
            <button onClick={() => handleOpenPortal('admin')} className="hover:text-white">
              CCISD Admin
            </button>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          PERSISTENT BOTTOM QUICK-ACCESS MOBILE & APP DOCK
      ==================================================================== */}
      <MobileQuickMenu
        activePortal={activePortal}
        attendeeTab={attendeeTab}
        branding={branding}
        currentAttendee={currentAttendee}
        savedCount={
          currentAttendee
            ? rsvps.filter((r) => recordBelongsToUser(r, currentAttendee)).length
            : 0
        }
        onNavigate={handleQuickNav}
      />

      {/* ====================================================================
          MODALS
      ==================================================================== */}

      {googleAuthModalMode && (
        <GoogleAuthModal
          mode={googleAuthModalMode}
          branding={branding}
          auth={auth}
          users={users}
          currentGoogleEmail={googleSession?.email || ''}
          onAuthenticated={handleGoogleAuthSuccess}
          onClose={() => setGoogleAuthModalMode(null)}
        />
      )}

      {pendingGoogleOnboarding && (
        <GoogleOnboardingModal
          googleProfile={pendingGoogleOnboarding}
          branding={branding}
          formFields={formFields}
          confirmedCount={users.filter((u) => u.status === 'confirmed').length}
          onComplete={handleCompleteGoogleOnboarding}
          onCancel={() => {
            setPendingGoogleOnboarding(null);
            setGoogleSession(null);
          }}
        />
      )}

      {registrationConfirmation && (
        <RegistrationConfirmationModal
          user={registrationConfirmation}
          branding={branding}
          onGoToPortal={() => {
            setRegistrationConfirmation(null);
            setActivePortal('attendee');
            if (pendingAttendeeTab) {
              setAttendeeTab(pendingAttendeeTab);
              setPendingAttendeeTab(null);
            } else {
              setAttendeeTab('my-schedule');
            }
          }}
          onClose={() => setRegistrationConfirmation(null)}
        />
      )}

      {activeSessionDetail && (
        <SessionDetailModal
          session={
            resolvedSessions.find((s) => s.id === activeSessionDetail.id) ||
            activeSessionDetail
          }
          currentUser={currentUser}
          activePortal={activePortal}
          rsvps={rsvps}
          checkins={checkins}
          engagement={engagement}
          setEngagement={setEngagement}
          dispatchSheetMutation={dispatchSheetMutation}
          onToggleRsvp={(sesId) => handleToggleSessionRsvp(sesId)}
          onTypedCodeCheckIn={handleAttendeeTypedCodeCheckIn}
          onOpenRoomCodeSheet={(s) => setRoomCodeSheetSession(s)}
          onClose={() => setActiveSessionDetail(null)}
          showToast={showToast}
        />
      )}

      {roomCodeSheetSession && (
        <RoomCodeSheetModal
          session={roomCodeSheetSession}
          branding={branding}
          onClose={() => setRoomCodeSheetSession(null)}
        />
      )}

      {confirmResetModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-400/40 text-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-300">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="text-lg font-black">Reset Conference Data to Defaults?</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              This will restore the default CCISD sample sessions, tracks, branding colors, and sample Google Workspace registrants.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmResetModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleResetDemoData}
                className="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-extrabold"
              >
                Yes, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 1. PUBLIC CONFERENCE MICROSITE
// ============================================================================

function PublicMicrosite({
  branding,
  isDark,
  cardClass,
  subtleCardClass,
  sessionTracks,
  sessions,
  rsvps,
  checkins,
  users,
  announcements,
  floorRooms,
  eventGuide,
  currentAttendee,
  onOpenGoogleSignIn,
  onOpenAttendeePortal,
  onToggleRsvp,
  onSelectSession
}) {
  const [selectedTrack, setSelectedTrack] = useState('ALL');

  useEffect(() => {
    if (selectedTrack !== 'ALL' && !sessionTracks.includes(selectedTrack)) {
      setSelectedTrack('ALL');
    }
  }, [sessionTracks, selectedTrack]);

  const confirmedCount = useMemo(
    () => users.filter((u) => u.status === 'confirmed').length,
    [users]
  );
  const spotsRemaining = Math.max(0, Number(branding.overallCapacity || 400) - confirmedCount);

  const myRsvpIds = useMemo(() => {
    if (!currentAttendee) return new Set();
    return new Set(
      rsvps.filter((r) => recordBelongsToUser(r, currentAttendee)).map((r) => r.sessionId)
    );
  }, [rsvps, currentAttendee]);

  const myCheckinIds = useMemo(() => {
    if (!currentAttendee) return new Set();
    return new Set(
      checkins.filter((c) => recordBelongsToUser(c, currentAttendee)).map((c) => c.sessionId)
    );
  }, [checkins, currentAttendee]);

  const filteredSessions = useMemo(() => {
    if (selectedTrack === 'ALL') return sessions;
    return sessions.filter((s) => s.track === selectedTrack);
  }, [sessions, selectedTrack]);

  return (
    <div className="pb-8">
      {/* HERO BANNER */}
      <section
        style={{
          background: branding.heroBannerDataUrl
            ? `linear-gradient(to bottom, rgba(10, 20, 47, 0.86), rgba(10, 20, 47, 0.96)), url(${branding.heroBannerDataUrl}) center/cover no-repeat`
            : `radial-gradient(circle at 76% 24%, ${branding.auroraViolet}45 0%, transparent 46%), radial-gradient(circle at 58% 58%, ${branding.auroraTeal}38 0%, transparent 52%), linear-gradient(180deg, ${branding.primaryBg} 0%, #132959 68%, #0a142f 100%)`
        }}
        className="relative overflow-hidden text-white pt-10 sm:pt-14"
      >
        <div className="max-w-7xl mx-auto px-4 pb-8 sm:pb-12 grid lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-slate-950/80 border border-sky-200/35 backdrop-blur-md">
              <CCISDEmblem
                customLogo={branding.logoDataUrl}
                logoShape={branding.logoShape}
                logoLightBg={branding.logoLightBg}
                size={44}
              />
              <div className="text-xs sm:text-sm">
                <div className="font-extrabold tracking-wide uppercase text-teal-200">
                  Copper Country Intermediate School District
                </div>
                <div className="text-slate-100 font-medium">
                  Supporting a Lifetime of Learning • Google Workspace Sign-In
                </div>
              </div>
            </div>

            <h1
              style={{ color: '#fde047' }}
              className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-wider uppercase leading-tight"
            >
              {branding.title}
            </h1>

            <div className="space-y-1.5">
              <div className="text-lg sm:text-2xl font-extrabold tracking-widest uppercase text-white">
                {branding.subtitle}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm sm:text-base text-teal-200 font-bold">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 shrink-0" /> {branding.dateDisplay}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 shrink-0" /> {branding.venueName}
                </span>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-100 max-w-2xl leading-relaxed font-medium">
              {branding.heroDescription}
            </p>

            {/* Personalized Welcome Strip if Signed in with Google, or Google Sign-In CTA */}
            {currentAttendee ? (
              <div className="p-4 rounded-2xl bg-slate-950/85 border-2 border-emerald-300/60 backdrop-blur-md space-y-3 max-w-xl">
                <div className="flex items-center gap-3">
                  <GoogleUserAvatar user={currentAttendee} size={46} showGoogleBadge={true} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                      Signed in with Google • {currentAttendee.district}
                    </div>
                    <div className="text-base sm:text-lg font-black text-white truncate">
                      Welcome back, {currentAttendee.name}!
                    </div>
                    <div className="text-xs text-slate-200 truncate">
                      {currentAttendee.email} • {myRsvpIds.size} Saved Session{myRsvpIds.size === 1 ? '' : 's'} • {myCheckinIds.size} Checked In
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenAttendeePortal}
                    style={{ backgroundColor: branding.accentGold, color: '#090f1f' }}
                    className="px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm shadow-lg hover:opacity-95 transition flex items-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white"
                  >
                    <Star className="w-4 h-4" /> Open My Personalized Schedule & Check-In
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenGoogleSignIn}
                  className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 font-black text-sm sm:text-base shadow-xl transition flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                >
                  <GoogleLogoSVG className="w-5 h-5" /> Sign in with Google (Free Registration & Schedule)
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-100 pt-1 font-semibold">
              <span className="px-3.5 py-1.5 rounded-full bg-emerald-950/90 border border-emerald-300/60 text-emerald-100 font-bold">
                {spotsRemaining > 0
                  ? `${spotsRemaining} Confirmed Spots Remaining (Cap: ${branding.overallCapacity})`
                  : 'At Capacity — Automatic Waitlist Active'}
              </span>
              <span>• {sessions.length} Breakout & Keynote Sessions</span>
              <span>• Personalized Schedule per Google Account</span>
            </div>
          </div>

          {/* Right Hero Column — Flattened CCISD Inservice Constellation Icon */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            {branding.headerFeatureDataUrl ? (
              <div className="w-full max-w-sm rounded-3xl overflow-hidden border-2 border-sky-200/35 bg-slate-950/80 shadow-2xl p-2.5 backdrop-blur-md">
                <img
                  src={branding.headerFeatureDataUrl}
                  alt="Conference Header Featured Visual"
                  className="w-full max-h-80 object-contain rounded-2xl mx-auto"
                />
              </div>
            ) : (
              <div className="w-full max-w-sm rounded-3xl border-2 border-sky-200/35 bg-slate-950/85 backdrop-blur-md p-3.5 space-y-3 shadow-2xl">
                <div className="aspect-square w-full rounded-2xl overflow-hidden border border-sky-200/25 shadow-inner">
                  <InserviceConstellationArtwork className="w-full h-full" />
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-slate-900 border border-sky-200/20">
                    <div className="text-lg font-black text-amber-300">{sessions.length}</div>
                    <div className="text-xs text-slate-100 font-semibold">Sessions</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-sky-200/20">
                    <div className="text-lg font-black text-teal-200">{sessionTracks.length}</div>
                    <div className="text-xs text-slate-100 font-semibold">Tracks</div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900 border border-sky-200/20">
                    <div className="text-lg font-black text-emerald-200">14</div>
                    <div className="text-xs text-slate-100 font-semibold">Districts</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <PineTreelineSVG />
      </section>

      {/* MAIN PUBLIC CONTENT SECTIONS */}
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-12">
        {branding.showAnnouncements && announcements.length > 0 && (
          <section aria-labelledby="announcements-heading" className="space-y-4">
            <div className="flex items-center gap-2">
              <Megaphone className={`w-5 h-5 ${isDark ? 'text-amber-300' : 'text-amber-700'}`} />
              <h2 id="announcements-heading" className="text-xl font-black">
                Conference Announcements & Updates
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {announcements.map((ann) => (
                <div key={ann.id} className={`${cardClass} rounded-2xl p-5 space-y-2`}>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        isDark
                          ? 'bg-indigo-950 border border-indigo-300/40 text-indigo-100'
                          : 'bg-indigo-100 border border-indigo-300 text-indigo-950'
                      }`}
                    >
                      {ann.audience}
                    </span>
                    <span className={`text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base sm:text-lg">{ann.title}</h3>
                  <p className={`text-sm leading-relaxed ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                    {ann.message}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Public Agenda & Session Lineup */}
        {branding.showAgendaPreview && (
          <section id="public-schedule" aria-labelledby="schedule-heading" className="space-y-5 scroll-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 id="schedule-heading" className="text-2xl font-black">
                  Inservice Agenda & Breakout Tracks
                </h2>
                <p className={`text-sm mt-1 font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  {currentAttendee
                    ? `Personalizing view for ${currentAttendee.name} (${currentAttendee.email}). Tap any session to add or remove it from your schedule.`
                    : 'Explore sessions below. Sign in with your Google Account to build your personal schedule and check into sessions.'}
                </p>
              </div>
              <div
                role="group"
                aria-label="Filter sessions by learning track"
                className="flex overflow-x-auto pb-1.5 sm:pb-0 sm:flex-wrap gap-1.5 -mx-1 px-1"
              >
                <button
                  type="button"
                  onClick={() => setSelectedTrack('ALL')}
                  aria-pressed={selectedTrack === 'ALL'}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    selectedTrack === 'ALL'
                      ? 'bg-amber-300 text-slate-950 shadow-sm'
                      : `${subtleCardClass} hover:opacity-95`
                  }`}
                >
                  All Tracks ({sessions.length})
                </button>
                {sessionTracks.map((track) => (
                  <button
                    type="button"
                    key={track}
                    onClick={() => setSelectedTrack(track)}
                    aria-pressed={selectedTrack === track}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                      selectedTrack === track
                        ? 'bg-amber-300 text-slate-950 font-extrabold shadow-sm'
                        : `${subtleCardClass} hover:opacity-95`
                    }`}
                  >
                    {track}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredSessions.map((ses) => {
                const confirmedSeats = rsvps.filter(
                  (r) => r.sessionId === ses.id && r.status === 'confirmed'
                ).length;
                const seatsLeft = Math.max(0, Number(ses.capacity || 0) - confirmedSeats);
                const isSavedByMe = myRsvpIds.has(ses.id);
                const isCheckedInByMe = myCheckinIds.has(ses.id);

                return (
                  <article
                    key={ses.id}
                    className={`${cardClass} rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-amber-300/70 transition ${
                      isSavedByMe ? 'ring-2 ring-emerald-400/70' : ''
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`px-2.5 py-1 rounded-lg font-extrabold ${
                            isDark
                              ? 'bg-teal-950 border border-teal-300/50 text-teal-100'
                              : 'bg-teal-900 text-white'
                          }`}
                        >
                          {ses.track}
                        </span>
                        <span className={`font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                          {ses.timeSlot}
                        </span>
                      </div>

                      {(isSavedByMe || isCheckedInByMe) && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {isSavedByMe && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-200 text-[11px] font-extrabold">
                              ★ In Your Schedule
                            </span>
                          )}
                          {isCheckedInByMe && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-extrabold">
                              ✓ Verified Check-In
                            </span>
                          )}
                        </div>
                      )}

                      <h3 className="text-base sm:text-lg font-extrabold leading-snug">{ses.title}</h3>
                      <div className={`text-xs sm:text-sm font-bold ${isDark ? 'text-amber-200' : 'text-indigo-900'}`}>
                        {ses.speaker}
                      </div>
                      <p className={`text-xs sm:text-sm leading-relaxed line-clamp-3 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                        {ses.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-sky-300/20 space-y-2.5 text-xs sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-extrabold flex items-center gap-1">
                          <MapPin className={`w-4 h-4 shrink-0 ${isDark ? 'text-teal-300' : 'text-teal-800'}`} />{' '}
                          {ses.room}
                        </div>
                        <div className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                          {seatsLeft > 0 ? `${seatsLeft}/${ses.capacity} open` : 'Waitlist'}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleRsvp(ses.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold transition ${
                            isSavedByMe
                              ? 'bg-rose-500/20 text-rose-200 border border-rose-300/40'
                              : 'bg-emerald-400 text-slate-950'
                          }`}
                        >
                          {isSavedByMe ? 'Remove from Schedule' : '+ Add to My Schedule'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectSession(ses)}
                          aria-label={`View details for ${ses.title}`}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                            isDark
                              ? 'bg-indigo-900 hover:bg-indigo-800 text-white border border-indigo-300/50'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          Details <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Room Locations Directory & Event Guide Preview */}
        {(branding.showFloorPlanPublic || branding.showEventGuidePublic) && (
          <div id="public-venue-guide" className="grid lg:grid-cols-12 gap-6 scroll-mt-20">
            {branding.showFloorPlanPublic && (
              <div
                className={`${
                  branding.showEventGuidePublic ? 'lg:col-span-7' : 'lg:col-span-12'
                } ${cardClass} rounded-3xl p-6 space-y-4`}
              >
                <div>
                  <h3 className="text-lg font-black flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-teal-400" /> Room Locations & Building Directory
                  </h3>
                  <p className="text-xs opacity-75">{branding.venueName}</p>
                </div>
                <RoomLocationsList
                  floorRooms={floorRooms}
                  sessions={sessions}
                  personalSessionIds={myRsvpIds}
                  subtleCardClass={subtleCardClass}
                />
              </div>
            )}

            {branding.showEventGuidePublic && (
              <div
                className={`${
                  branding.showFloorPlanPublic ? 'lg:col-span-5' : 'lg:col-span-12'
                } ${cardClass} rounded-3xl p-6 space-y-4`}
              >
                <h3 className="text-lg font-black flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-400" /> Attendee Event Guide
                </h3>
                <EventGuideCards eventGuide={eventGuide} subtleCardClass={subtleCardClass} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 2. PERSONALIZED ATTENDEE PORTAL (UNIQUE TO SIGNED-IN GOOGLE ACCOUNT)
// ============================================================================

function AttendeePortal({
  branding,
  sessionTracks,
  isDark,
  cardClass,
  subtleCardClass,
  currentUser,
  formFields,
  attendeeTab,
  setAttendeeTab,
  attendeeTimeSlotFilter,
  setAttendeeTimeSlotFilter,
  sessions,
  rsvps,
  checkins,
  engagement,
  floorRooms,
  eventGuide,
  onToggleRsvp,
  onTypedCodeCheckIn,
  onUpdateOwnProfile,
  onSwitchGoogleAccount,
  onSelectSession,
  onLogout,
  showToast
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [selectedCheckinSessionId, setSelectedCheckinSessionId] = useState('');
  const [typedSessionCode, setTypedSessionCode] = useState('');
  const [scheduleCodeInputs, setScheduleCodeInputs] = useState({});

  // Editable personal profile state synced strictly to currentUser
  const [editName, setEditName] = useState(currentUser.name);
  const [editDistrict, setEditDistrict] = useState(currentUser.district);
  const [editCustom, setEditCustom] = useState(currentUser.customResponses || {});

  useEffect(() => {
    setEditName(currentUser.name);
    setEditDistrict(currentUser.district);
    setEditCustom(currentUser.customResponses || {});
  }, [currentUser]);

  // Strictly scoped to ONLY this logged-in Google user (supports User_ID and Google_Email sheet matching!)
  const myRsvps = useMemo(
    () => rsvps.filter((r) => recordBelongsToUser(r, currentUser)),
    [rsvps, currentUser]
  );

  const myRsvpSessionIds = useMemo(
    () => new Set(myRsvps.map((r) => r.sessionId)),
    [myRsvps]
  );

  const myCheckins = useMemo(
    () => checkins.filter((c) => recordBelongsToUser(c, currentUser)),
    [checkins, currentUser]
  );

  const mySurveys = useMemo(
    () => engagement.surveys.filter((s) => recordBelongsToUser(s, currentUser)),
    [engagement.surveys, currentUser]
  );

  // Default check-in selector prioritizes this user's own scheduled sessions
  useEffect(() => {
    const myFirstUnchecked = myRsvps.find(
      (r) => !myCheckins.some((c) => c.sessionId === r.sessionId)
    );
    if (
      !selectedCheckinSessionId ||
      !sessions.some((s) => s.id === selectedCheckinSessionId)
    ) {
      setSelectedCheckinSessionId(
        myFirstUnchecked?.sessionId || myRsvps[0]?.sessionId || sessions[0]?.id || ''
      );
    }
  }, [sessions, myRsvps, myCheckins, selectedCheckinSessionId]);

  useEffect(() => {
    if (trackFilter !== 'ALL' && !sessionTracks.includes(trackFilter)) {
      setTrackFilter('ALL');
    }
  }, [sessionTracks, trackFilter]);

  // Distinct conference time slots in chronological order for personalized Day Timeline
  const allTimeSlots = useMemo(() => {
    const unique = [];
    sessions.forEach((s) => {
      if (s.timeSlot && !unique.includes(s.timeSlot)) {
        unique.push(s.timeSlot);
      }
    });
    return unique;
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const matchesTrack = trackFilter === 'ALL' || s.track === trackFilter;
      const matchesSlot =
        attendeeTimeSlotFilter === 'ALL' || s.timeSlot === attendeeTimeSlotFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.speaker.toLowerCase().includes(q) ||
        s.room.toLowerCase().includes(q);
      return matchesTrack && matchesSlot && matchesSearch;
    });
  }, [sessions, trackFilter, attendeeTimeSlotFilter, searchQuery]);

  // Personal CSV itinerary download unique to this Google user
  const handleDownloadMyScheduleCsv = () => {
    const headers = [
      'Attendee Name',
      'Google Account Email',
      'School District',
      'Time Slot',
      'Session Title',
      'Track',
      'Room Location',
      'Presenter',
      'RSVP Status',
      'Attendance Check-In'
    ];
    const rows = myRsvps.map((r) => {
      const ses = sessions.find((s) => s.id === r.sessionId);
      const chk = myCheckins.find((c) => c.sessionId === r.sessionId);
      return [
        currentUser.name,
        currentUser.email,
        currentUser.district,
        ses?.timeSlot || '',
        ses?.title || '',
        ses?.track || '',
        ses?.room || '',
        ses?.speaker || '',
        r.status,
        chk
          ? `Verified (${new Date(chk.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })})`
          : 'Pending 6-Char Code'
      ];
    });
    downloadCsvFile(
      `ccisd-schedule-${currentUser.email.split('@')[0]}.csv`,
      headers,
      rows
    );
    showToast('Downloaded your personal conference schedule CSV!');
  };

  const navItems = [
    { id: 'my-schedule', label: `My Schedule (${myRsvps.length})`, icon: Star },
    { id: 'agenda', label: 'Explore Sessions', icon: Calendar },
    { id: 'code-checkin', label: `Code Check-In (${myCheckins.length})`, icon: KeyRound },
    { id: 'guide', label: 'My Rooms & Guide', icon: Compass },
    { id: 'profile', label: 'My Google Profile', icon: UserCheck }
  ];

  const myScheduledSessionsList = sessions.filter((s) => myRsvpSessionIds.has(s.id));
  const otherSessionsList = sessions.filter((s) => !myRsvpSessionIds.has(s.id));

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Unique Google Account Identity & Personal Progress Header */}
      <div className={`${cardClass} rounded-3xl p-5 sm:p-6 space-y-5`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <GoogleUserAvatar user={currentUser} size={58} showGoogleBadge={true} />
            <div className="space-y-1 min-w-0">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white text-slate-950 text-[11px] font-extrabold shadow-sm">
                  <GoogleLogoSVG className="w-3 h-3" /> {currentUser.email}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                    currentUser.status === 'confirmed'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                  }`}
                >
                  {currentUser.status === 'confirmed' ? 'Confirmed Seat' : 'Waitlisted'}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black truncate">{currentUser.name}</h1>
              <div className="text-xs opacity-85 flex flex-wrap items-center gap-2 font-semibold">
                <span className="text-teal-300 font-bold">{currentUser.district}</span>
                {currentUser.customResponses?.jobRole && (
                  <>
                    <span>•</span>
                    <span>{currentUser.customResponses.jobRole}</span>
                  </>
                )}
                {currentUser.customResponses?.picNumber && (
                  <>
                    <span>•</span>
                    <span className="font-mono text-amber-200">
                      MOECS PIC: #{currentUser.customResponses.picNumber}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAttendeeTab('code-checkin')}
              style={{ backgroundColor: branding.accentGold, color: '#0f172a' }}
              className="px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm shadow-md flex items-center gap-1.5"
            >
              <KeyRound className="w-4 h-4" /> Enter 6-Char Session Code
            </button>
            <button
              type="button"
              onClick={onSwitchGoogleAccount}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold flex items-center gap-1.5 border border-slate-600"
              title="Switch to a different Google Account"
            >
              <GoogleLogoSVG className="w-3.5 h-3.5" /> Switch Account
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-400/30 text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Personalized Attendee Progress Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-sky-200/15 text-xs">
          <div className={`${subtleCardClass} rounded-2xl p-3`}>
            <div className="opacity-70 font-semibold">My Personal Schedule</div>
            <div className="text-lg font-black text-amber-300 mt-0.5">
              {myRsvps.length} / {allTimeSlots.length} Blocks
            </div>
          </div>
          <div className={`${subtleCardClass} rounded-2xl p-3`}>
            <div className="opacity-70 font-semibold">Verified Check-Ins</div>
            <div className="text-lg font-black text-emerald-300 mt-0.5">
              {myCheckins.length} Session{myCheckins.length === 1 ? '' : 's'}
            </div>
          </div>
          <div className={`${subtleCardClass} rounded-2xl p-3`}>
            <div className="opacity-70 font-semibold">Evaluations Submitted</div>
            <div className="text-lg font-black text-teal-300 mt-0.5">
              {mySurveys.length} Feedback{mySurveys.length === 1 ? '' : 's'}
            </div>
          </div>
          <div className={`${subtleCardClass} rounded-2xl p-3`}>
            <div className="opacity-70 font-semibold">Dietary / Profile</div>
            <div className="text-sm font-extrabold truncate mt-1">
              {currentUser.customResponses?.dietary || 'Standard Lunch'}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex overflow-x-auto pb-1.5 sm:pb-0 sm:flex-wrap gap-2 -mx-1 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = attendeeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setAttendeeTab(item.id)}
              className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 shrink-0 ${
                active
                  ? 'bg-emerald-400 text-slate-950 shadow-sm font-extrabold'
                  : `${subtleCardClass} hover:opacity-90`
              }`}
            >
              <Icon className="w-4 h-4" /> {item.label}
            </button>
          );
        })}
      </div>

      {/* ====================================================================
          TAB 1: MY PERSONALIZED CHRONOLOGICAL SCHEDULE & INLINE CHECK-IN
      ==================================================================== */}
      {attendeeTab === 'my-schedule' && (
        <div className={`${cardClass} rounded-2xl p-5 sm:p-6 space-y-5`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-black">
                {currentUser.name.split(' ')[0]}’s Personal Inservice Schedule
              </h2>
              <p className="text-xs opacity-80">
                Unique to <strong>{currentUser.email}</strong>. Enter each room’s 6-character code below to verify SCECH attendance.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {myRsvps.length > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadMyScheduleCsv}
                  className="px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-300/40 text-indigo-100 text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export My Itinerary (.CSV)
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAttendeeTimeSlotFilter('ALL');
                  setAttendeeTab('agenda');
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add / Browse Sessions
              </button>
            </div>
          </div>

          {/* Chronological Time-Block Planner Personalized to This User */}
          <div className="space-y-3.5">
            {allTimeSlots.map((slot) => {
              const slotRsvps = myRsvps.filter((r) => {
                const s = sessions.find((item) => item.id === r.sessionId);
                return s?.timeSlot === slot;
              });

              if (slotRsvps.length === 0) {
                return (
                  <div
                    key={slot}
                    className={`${subtleCardClass} rounded-2xl p-4 border-dashed flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {slot}
                      </div>
                      <div className="text-xs sm:text-sm font-bold opacity-85">
                        Open Time Block — No session reserved on your schedule yet
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAttendeeTimeSlotFilter(slot);
                        setAttendeeTab('agenda');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-sky-400/20 hover:bg-sky-400/30 border border-sky-300/40 text-sky-200 text-xs font-extrabold shrink-0"
                    >
                      Choose a {slot.split('-')[0].trim()} Session →
                    </button>
                  </div>
                );
              }

              return slotRsvps.map((rsvp) => {
                const ses = sessions.find((s) => s.id === rsvp.sessionId);
                if (!ses) return null;
                const checkin = myCheckins.find((c) => c.sessionId === ses.id);
                const mySurvey = mySurveys.find((srv) => srv.sessionId === ses.id);
                const matchedRoom = floorRooms.find(
                  (rm) =>
                    rm.name.toLowerCase() === ses.room.toLowerCase() ||
                    ses.room.toLowerCase().includes(rm.name.split('(')[0].trim().toLowerCase())
                );

                return (
                  <div
                    key={ses.id}
                    className={`${subtleCardClass} rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-extrabold text-amber-300 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {ses.timeSlot}
                        </span>
                        <span>•</span>
                        <span className="font-extrabold text-teal-300 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {ses.room}
                        </span>
                        {matchedRoom?.wing && (
                          <span className="opacity-75">({matchedRoom.wing})</span>
                        )}
                        {rsvp.status === 'waitlisted' && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[11px] font-bold">
                            Waitlisted
                          </span>
                        )}
                        {slotRsvps.length > 1 && (
                          <span className="px-2 py-0.5 rounded bg-rose-500/25 text-rose-200 text-[11px] font-bold">
                            Time Overlap
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectSession(ses)}
                        className="text-left font-extrabold text-sm sm:text-base hover:underline block"
                      >
                        {ses.title}
                      </button>

                      <div className="text-xs opacity-80 flex flex-wrap items-center gap-2">
                        <span>{ses.speaker}</span>
                        <span>•</span>
                        <span className="px-2 py-0.5 rounded bg-teal-500/15 text-teal-200 font-semibold">
                          {ses.track}
                        </span>
                        {mySurvey && (
                          <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 font-bold">
                            ★ Rated {mySurvey.rating}/5
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {checkin ? (
                        <span className="px-3 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Checked In (
                          {new Date(checkin.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                          )
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            maxLength={8}
                            value={scheduleCodeInputs[ses.id] || ''}
                            onChange={(e) =>
                              setScheduleCodeInputs((prev) => ({
                                ...prev,
                                [ses.id]: e.target.value.toUpperCase()
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const ok = onTypedCodeCheckIn(
                                  ses.id,
                                  scheduleCodeInputs[ses.id] || ''
                                );
                                if (ok) {
                                  setScheduleCodeInputs((prev) => ({ ...prev, [ses.id]: '' }));
                                }
                              }
                            }}
                            placeholder="6-char code"
                            aria-label={`Enter 6-character code for ${ses.title}`}
                            className={`w-28 px-2.5 py-2 rounded-xl font-mono uppercase text-xs border ${
                              isDark
                                ? 'bg-slate-950 border-indigo-400/30 text-white'
                                : 'bg-white border-slate-300 text-slate-900'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const ok = onTypedCodeCheckIn(
                                ses.id,
                                scheduleCodeInputs[ses.id] || ''
                              );
                              if (ok) {
                                setScheduleCodeInputs((prev) => ({ ...prev, [ses.id]: '' }));
                              }
                            }}
                            style={{ backgroundColor: branding.accentGold, color: '#0f172a' }}
                            className="px-3 py-2 rounded-xl text-xs font-extrabold"
                          >
                            Verify Code
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectSession(ses)}
                        className="px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 text-xs font-bold"
                      >
                        {mySurvey ? 'Q&A / Slides' : 'Rate / Q&A'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleRsvp(ses.id)}
                        className="p-2 rounded-xl text-rose-300 hover:bg-rose-500/15"
                        title="Remove from My Schedule"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              });
            })}
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: EXPLORE ALL SESSIONS & BUILD PERSONAL SCHEDULE
      ==================================================================== */}
      {attendeeTab === 'agenda' && (
        <div className="space-y-4">
          <div className={`${cardClass} rounded-2xl p-4 grid md:grid-cols-12 gap-3`}>
            <div className="relative md:col-span-5">
              <Search className="w-4 h-4 absolute left-3.5 top-3 opacity-60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sessions, presenters, or rooms..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm border ${
                  isDark
                    ? 'bg-slate-950 border-indigo-400/30 text-white'
                    : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              />
            </div>
            <select
              value={attendeeTimeSlotFilter}
              onChange={(e) => setAttendeeTimeSlotFilter(e.target.value)}
              className={`md:col-span-3 px-3 py-2 rounded-xl text-xs sm:text-sm border font-semibold ${
                isDark
                  ? 'bg-slate-950 border-indigo-400/30 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              <option value="ALL">All Time Slots</option>
              {allTimeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className={`md:col-span-4 px-3 py-2 rounded-xl text-xs sm:text-sm border font-semibold ${
                isDark
                  ? 'bg-slate-950 border-indigo-400/30 text-white'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}
            >
              <option value="ALL">All Learning Tracks</option>
              {sessionTracks.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {filteredSessions.map((ses) => {
              const myRsvp = myRsvps.find((r) => r.sessionId === ses.id);
              const myCheckin = myCheckins.find((c) => c.sessionId === ses.id);
              const confirmedCount = rsvps.filter(
                (r) => r.sessionId === ses.id && r.status === 'confirmed'
              ).length;
              const overlapsExisting =
                !myRsvp &&
                myRsvps.some((r) => {
                  const other = sessions.find((s) => s.id === r.sessionId);
                  return other?.timeSlot === ses.timeSlot;
                });

              return (
                <div
                  key={ses.id}
                  className={`${cardClass} rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                    myRsvp ? 'ring-2 ring-emerald-400/60' : ''
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-lg bg-teal-500/20 text-teal-300 font-bold">
                        {ses.track}
                      </span>
                      <span className="font-semibold opacity-85">{ses.timeSlot}</span>
                    </div>
                    <h3 className="text-base font-extrabold">{ses.title}</h3>
                    <div className="text-xs text-amber-300 font-semibold">{ses.speaker}</div>
                    <p className="text-xs opacity-80">{ses.description}</p>
                  </div>

                  <div className="pt-3 border-t border-indigo-400/15 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-teal-400" /> {ses.room}
                      </span>
                      <span className="opacity-75">
                        {confirmedCount}/{ses.capacity} Reserved
                      </span>
                    </div>

                    {overlapsExisting && (
                      <div className="text-[11px] text-amber-300 font-semibold">
                        Note: You already have another session saved during {ses.timeSlot}.
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleRsvp(ses.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                          myRsvp
                            ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                            : 'bg-emerald-400 text-slate-950'
                        }`}
                      >
                        {myRsvp
                          ? myRsvp.status === 'waitlisted'
                            ? 'Leave Session Waitlist'
                            : '✓ In My Schedule (Remove)'
                          : '+ Add to My Schedule'}
                      </button>

                      <div className="flex items-center gap-2">
                        {myCheckin && (
                          <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Checked In
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectSession(ses)}
                          className="px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 text-xs font-bold"
                        >
                          Q&A / Poll / Survey
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 3: DEDICATED 6-CHARACTER TYPED SESSION CODE CHECK-IN
      ==================================================================== */}
      {attendeeTab === 'code-checkin' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className={`${cardClass} rounded-2xl p-6 space-y-5`}>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-300">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold">6-Character Session Code Check-In</h2>
                <p className="text-xs opacity-75">
                  Logging attendance for <strong>{currentUser.email}</strong>
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950/70 border border-indigo-400/25 p-5 space-y-4 text-slate-100">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200 block">
                  1. Select Your Session (Your scheduled sessions appear first):
                </label>
                <select
                  value={selectedCheckinSessionId}
                  onChange={(e) => {
                    setSelectedCheckinSessionId(e.target.value);
                    setTypedSessionCode('');
                  }}
                  className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-900 border border-indigo-400/30 text-white text-base sm:text-sm"
                >
                  {myScheduledSessionsList.length > 0 && (
                    <optgroup label="★ My Scheduled Sessions">
                      {myScheduledSessionsList.map((s) => (
                        <option key={s.id} value={s.id}>
                          [{s.timeSlot}] {s.title} — {s.room}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {otherSessionsList.length > 0 && (
                    <optgroup
                      label={
                        myScheduledSessionsList.length > 0
                          ? 'Other Conference Sessions'
                          : 'All Conference Sessions'
                      }
                    >
                      {otherSessionsList.map((s) => (
                        <option key={s.id} value={s.id}>
                          [{s.timeSlot}] {s.title} — {s.room}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-amber-300 block">
                  2. Type the 6-Character Session Code:
                </label>
                <input
                  type="text"
                  maxLength={8}
                  value={typedSessionCode}
                  onChange={(e) => setTypedSessionCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const ok = onTypedCodeCheckIn(selectedCheckinSessionId, typedSessionCode);
                      if (ok) setTypedSessionCode('');
                    }
                  }}
                  placeholder="E.G. NORTH1"
                  autoComplete="off"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full min-h-[52px] px-4 py-3 rounded-xl font-mono uppercase tracking-[0.25em] text-center text-lg font-black bg-slate-900 border-2 border-amber-400/50 focus:border-amber-300 focus:outline-none text-white"
                />
                <p className="text-[11px] text-slate-400">
                  Self check-in requires typing the session’s exact 6-character code. Need assistance? A CCISD Admin can check you in manually on the backend.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const ok = onTypedCodeCheckIn(selectedCheckinSessionId, typedSessionCode);
                  if (ok) setTypedSessionCode('');
                }}
                style={{ backgroundColor: branding.accentGold, color: '#0f172a' }}
                className="w-full min-h-[50px] py-3.5 rounded-xl font-black text-sm sm:text-base shadow-lg active:scale-[0.99] transition flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" /> Verify Code & Check In
              </button>
            </div>
          </div>

          {/* Attendee's Own Verified Check-In History */}
          <div className={`${cardClass} rounded-2xl p-6 space-y-4`}>
            <h3 className="text-lg font-extrabold flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" /> My Verified Attendance Log ({myCheckins.length})
            </h3>
            {myCheckins.length === 0 ? (
              <div className="py-12 text-center text-xs opacity-70">
                No session check-ins recorded under {currentUser.email} yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {myCheckins.map((chk) => {
                  const ses = sessions.find((s) => s.id === chk.sessionId);
                  return (
                    <div
                      key={chk.id}
                      className={`${subtleCardClass} rounded-xl p-3.5 flex items-center justify-between gap-3`}
                    >
                      <div>
                        <div className="font-bold text-xs sm:text-sm">
                          {ses?.title || 'Conference Session'}
                        </div>
                        <div className="text-[11px] opacity-75">
                          {ses?.room} • {ses?.timeSlot} • {chk.method}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold shrink-0">
                        {new Date(chk.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 4: EVENT GUIDE & PERSONALIZED ROOM LOCATIONS
      ==================================================================== */}
      {attendeeTab === 'guide' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-5 ${cardClass} rounded-2xl p-6 space-y-4`}>
            <h2 className="text-lg font-black flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400" /> Inservice Event Guide & Wi-Fi
            </h2>
            <EventGuideCards eventGuide={eventGuide} subtleCardClass={subtleCardClass} />
          </div>

          <div className={`lg:col-span-7 ${cardClass} rounded-2xl p-6 space-y-4`}>
            <div>
              <h2 className="text-lg font-black flex items-center gap-2">
                <Building2 className="w-5 h-5 text-teal-400" /> Breakout Room Locations
              </h2>
              <p className="text-xs opacity-75">
                Rooms hosting sessions on <strong>{currentUser.name.split(' ')[0]}’s schedule</strong> are highlighted below.
              </p>
            </div>
            <RoomLocationsList
              floorRooms={floorRooms}
              sessions={sessions}
              personalSessionIds={myRsvpSessionIds}
              subtleCardClass={subtleCardClass}
            />
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 5: MY GOOGLE ACCOUNT & EDITABLE PERSONAL DETAILS
      ==================================================================== */}
      {attendeeTab === 'profile' && (
        <div className={`${cardClass} rounded-2xl p-6 space-y-5 max-w-2xl`}>
          <div className="flex items-center gap-3.5">
            <GoogleUserAvatar user={currentUser} size={56} showGoogleBadge={true} />
            <div>
              <h2 className="text-lg font-black">My Google Account & Conference Profile</h2>
              <p className="text-xs opacity-80">
                Your registration and schedule are uniquely linked to your verified Google Account.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className={`${subtleCardClass} p-3.5 rounded-xl`}>
              <div className="opacity-65">Verified Google Email (Login ID)</div>
              <div className="font-extrabold text-sm mt-0.5 flex items-center gap-1.5">
                <GoogleLogoSVG className="w-3.5 h-3.5" /> {currentUser.email}
              </div>
            </div>
            <div className={`${subtleCardClass} p-3.5 rounded-xl`}>
              <div className="opacity-65">Registration Status</div>
              <div className="font-extrabold text-sm mt-0.5 capitalize">{currentUser.status}</div>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateOwnProfile({
                name: editName,
                district: editDistrict,
                customResponses: editCustom
              });
            }}
            className="space-y-4 pt-2 border-t border-sky-200/15 text-xs"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold block">Display Name *</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border ${
                    isDark
                      ? 'bg-slate-950 border-indigo-400/30 text-white'
                      : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold block">Constituent School District *</label>
                <select
                  value={editDistrict}
                  onChange={(e) => setEditDistrict(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border ${
                    isDark
                      ? 'bg-slate-950 border-indigo-400/30 text-white'
                      : 'bg-white border-slate-300 text-slate-900'
                  }`}
                >
                  {CCISD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formFields.map((field) => {
              if (field.conditionalOnField) {
                const parentVal = editCustom[field.conditionalOnField] || '';
                if (parentVal !== field.conditionalValue) return null;
              }
              return (
                <div key={field.id} className="space-y-1">
                  <label className="font-bold block">
                    {field.label} {field.required && '*'}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      required={field.required}
                      value={editCustom[field.id] || ''}
                      onChange={(e) =>
                        setEditCustom({ ...editCustom, [field.id]: e.target.value })
                      }
                      className={`w-full px-3.5 py-2.5 rounded-xl border ${
                        isDark
                          ? 'bg-slate-950 border-indigo-400/30 text-white'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="">Select an option...</option>
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required={field.required}
                      value={editCustom[field.id] || ''}
                      onChange={(e) =>
                        setEditCustom({ ...editCustom, [field.id]: e.target.value })
                      }
                      className={`w-full px-3.5 py-2.5 rounded-xl border ${
                        isDark
                          ? 'bg-slate-950 border-indigo-400/30 text-white'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                style={{ backgroundColor: branding.accentGold, color: '#0f172a' }}
                className="px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm shadow-md"
              >
                Save My Profile Details
              </button>
              <button
                type="button"
                onClick={onSwitchGoogleAccount}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-2"
              >
                <GoogleLogoSVG className="w-4 h-4" /> Switch Google Account
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. DEDICATED CCISD ADMIN BACKEND PAGE
// ============================================================================

function AdminBackend({
  branding,
  setBranding,
  sessionTracks,
  onAddTrack,
  onRenameTrack,
  onDeleteTrack,
  speakers,
  setSpeakers,
  isDark,
  cardClass,
  subtleCardClass,
  currentAdmin,
  adminTab,
  setAdminTab,
  formFields,
  setFormFields,
  sessions,
  rawSessions,
  setSessions,
  users,
  setUsers,
  rsvps,
  setRsvps,
  onAdminAssignSession,
  onAdminRemoveSessionAssignment,
  checkins,
  setCheckins,
  onAdminToggleCheckIn,
  onOpenRoomCodeSheet,
  onSelectSession,
  floorRooms,
  setFloorRooms,
  eventGuide,
  setEventGuide,
  announcements,
  setAnnouncements,
  engagement,
  setEngagement,
  sheetWebAppUrl,
  sheetSyncStatus,
  sheetVersion,
  sheetLastSyncedAt,
  sheetSyncError,
  pendingWritesCount,
  autoPollEnabled,
  setAutoPollEnabled,
  onSaveSheetWebAppUrl,
  onForceSyncSheet,
  onInitializeRemoteWorkbook,
  dispatchSheetMutation,
  serializeUserToSheetRow,
  onOpenResetModal,
  onSwitchGoogleAccount,
  onLogout,
  showToast
}) {
  const [urlDraft, setUrlDraft] = useState(sheetWebAppUrl || '');
  const [showCodeGsViewer, setShowCodeGsViewer] = useState(false);
  const [copiedCodeGs, setCopiedCodeGs] = useState(false);

  useEffect(() => {
    setUrlDraft(sheetWebAppUrl || '');
  }, [sheetWebAppUrl]);

  const [userSearch, setUserSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    district: CCISD_DISTRICTS[0],
    role: 'attendee'
  });

  const [newTrackInput, setNewTrackInput] = useState('');
  const [editingTrackName, setEditingTrackName] = useState(null);
  const [editingTrackValue, setEditingTrackValue] = useState('');

  const [editingSpeaker, setEditingSpeaker] = useState(null);

  const [assignUserId, setAssignUserId] = useState(users[0]?.id || '');
  const [assignSessionId, setAssignSessionId] = useState(sessions[0]?.id || '');
  const [rosterViewSessionId, setRosterViewSessionId] = useState(sessions[0]?.id || '');

  const [editingSession, setEditingSession] = useState(null);

  const [selectedCheckinSessionId, setSelectedCheckinSessionId] = useState(sessions[0]?.id || '');
  const [checkinRosterSearch, setCheckinRosterSearch] = useState('');

  const [newField, setNewField] = useState({
    label: '',
    type: 'text',
    required: false,
    optionsText: '',
    conditionalOnField: '',
    conditionalValue: ''
  });

  const [newAnn, setNewAnn] = useState({
    title: '',
    message: '',
    audience: 'All Attendees',
    urgent: false
  });

  const [newPoll, setNewPoll] = useState({
    sessionId: sessions[0]?.id || '',
    question: '',
    optionsText: 'Strongly Agree, Agree, Neutral, Needs Follow-up'
  });
  const [answerDrafts, setAnswerDrafts] = useState({});

  const [newRoom, setNewRoom] = useState({
    name: '',
    wing: 'Level 1',
    capacity: 40,
    notes: ''
  });

  useEffect(() => {
    if (!sessions.some((s) => s.id === selectedCheckinSessionId)) {
      setSelectedCheckinSessionId(sessions[0]?.id || '');
    }
    if (!sessions.some((s) => s.id === assignSessionId)) {
      setAssignSessionId(sessions[0]?.id || '');
    }
    if (!sessions.some((s) => s.id === rosterViewSessionId)) {
      setRosterViewSessionId(sessions[0]?.id || '');
    }
  }, [sessions, selectedCheckinSessionId, assignSessionId, rosterViewSessionId]);

  useEffect(() => {
    if (!users.some((u) => u.id === assignUserId)) {
      setAssignUserId(users[0]?.id || '');
    }
  }, [users, assignUserId]);

  const sidebarItems = [
    { id: 'sheets-db', label: 'Google Sheets Live DB', icon: Database },
    { id: 'overview', label: 'Analytics & Insights', icon: BarChart3 },
    { id: 'registrations', label: `People & Users (${users.length})`, icon: Users },
    { id: 'sessions', label: `Sessions, Speakers & Tracks`, icon: Calendar },
    { id: 'checkins', label: `Session Check-Ins (${checkins.length})`, icon: KeyRound },
    { id: 'form-builder', label: 'Form Builder & Cap', icon: Sliders },
    { id: 'branding', label: 'Branding & Drive Uploads', icon: Palette },
    { id: 'rooms-guide', label: 'Rooms & Event Guide', icon: Building2 },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'engagement', label: 'Polls, Q&A & Surveys', icon: MessageSquare },
    { id: 'exports', label: 'Unified CSV Exports', icon: Download }
  ];

  // Update a Branding_Settings key locally + granularly in Google Sheets
  const updateBrandingSetting = (updatesObj) => {
    setBranding((prev) => {
      const next = { ...prev, ...updatesObj };
      const entries = Object.keys(updatesObj).map((k) => ({
        key: k,
        value: String(updatesObj[k] ?? '')
      }));
      dispatchSheetMutation('upsertKeyValues', {
        tab: 'Branding_Settings',
        keyColumn: 'Setting_Key',
        valueColumn: 'Setting_Value',
        entries
      });
      return next;
    });
  };

  // Update an Event_Guide key locally + granularly in Google Sheets
  const updateEventGuideSetting = (key, value) => {
    setEventGuide((prev) => ({ ...prev, [key]: value }));
    dispatchSheetMutation('upsertKeyValues', {
      tab: 'Event_Guide',
      keyColumn: 'Guide_Key',
      valueColumn: 'Guide_Value',
      entries: [{ key, value: String(value ?? '') }]
    });
  };

  // Upload Branding Images -> Saves to Google Drive via Apps Script when Sheet DB is connected (avoiding 50,000-char cell limit!)
  const handleBrandingDriveImageUpload = (file, settingKey, label) => {
    if (!file) return;
    compressImageFile(file, 900, async (dataUrl) => {
      setBranding((prev) => ({ ...prev, [settingKey]: dataUrl }));
      if (sheetWebAppUrl.trim()) {
        showToast(`Uploading ${label} to Google Drive & Branding_Settings tab...`, 'info');
        const res = await dispatchSheetMutation('uploadDriveImage', {
          settingKey,
          fileName: `ccisd-${settingKey}-${Date.now()}.png`,
          dataUrl
        });
        if (res?.url) {
          setBranding((prev) => ({ ...prev, [settingKey]: res.url }));
          showToast(`Saved ${label} to Google Drive and linked URL in Branding_Settings!`);
        }
      } else {
        showToast(`Updated ${label} in local preview! Connect Google Sheet to persist in Google Drive.`);
      }
    });
  };

  // CSV Bulk Import for Google Workspace / School District Attendees -> Writes rows to People_Users
  const handleCsvRosterImport = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = String(e.target?.result || '');
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        showToast('CSV needs a header row plus at least one attendee row (Name,GoogleEmail,District).', 'error');
        return;
      }
      let added = 0;
      const nextUsers = [...users];
      for (let i = 1; i < lines.length; i += 1) {
        const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        const [name, email, district] = cols;
        if (name && email && !nextUsers.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
          const createdUser = {
            id: `usr-imp-${Date.now()}-${i}`,
            name,
            email: email.toLowerCase(),
            role: 'attendee',
            district: district || 'Copper Country ISD',
            authProvider: 'google.com',
            googleVerified: false,
            status: 'confirmed',
            registeredAt: new Date().toISOString(),
            customResponses: {}
          };
          nextUsers.push(createdUser);
          dispatchSheetMutation('upsertRow', {
            tab: 'People_Users',
            keyColumn: 'User_ID',
            secondaryEmailMatch: true,
            rowObj: serializeUserToSheetRow(createdUser)
          });
          added += 1;
        }
      }
      setUsers(nextUsers);
      showToast(`Pre-registered ${added} Google Account user(s) into People_Users.`);
    };
    reader.readAsText(file);
  };

  const handleCopyCodeGs = () => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = GOOGLE_APPS_SCRIPT_CODE_GS;
      textArea.style.position = 'fixed';
      textArea.style.top = '-9999px';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (copied) {
        setCopiedCodeGs(true);
        showToast('Copied Code.gs to clipboard! Paste into Extensions > Apps Script in your Google Sheet.');
        setTimeout(() => setCopiedCodeGs(false), 3000);
        return;
      }
    } catch (_) {
      // Fallback to inline source viewer below
    }
    setShowCodeGsViewer(true);
    showToast('Opened Code.gs source viewer below so you can select and copy.', 'info');
  };

  const handleDownloadCodeGs = () => {
    const blob = new Blob([GOOGLE_APPS_SCRIPT_CODE_GS], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Code.gs');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Downloaded Code.gs file!');
  };

  const tabRowCounts = {
    Branding_Settings: Object.keys(DEFAULT_BRANDING).length,
    Tracks: sessionTracks.length,
    Speakers: speakers.length,
    Sessions: sessions.length,
    Rooms: floorRooms.length,
    People_Users: users.length,
    Schedules_RSVPs: rsvps.length,
    CheckIns: checkins.length,
    Announcements: announcements.length,
    Event_Guide: Object.keys(DEFAULT_EVENT_GUIDE).length,
    Form_Fields: formFields.length,
    Session_QA: engagement.questions.length,
    Live_Polls: engagement.polls.length,
    Feedback_Surveys: engagement.surveys.length
  };

  const exportRegistrationsCsv = () => {
    const headers = [
      'User ID',
      'Name',
      'Google Account Email',
      'Role',
      'School District',
      'Status',
      'Google Linked',
      'Registered At'
    ];
    const rows = users.map((u) => [
      u.id,
      u.name,
      u.email,
      u.role,
      u.district,
      u.status,
      u.googleVerified ? 'Verified Google Sign-In' : 'Pre-Registered Google Email',
      u.registeredAt
    ]);
    downloadCsvFile('ccisd-google-registrations.csv', headers, rows);
    showToast('Downloaded Google Registrations CSV.');
  };

  const exportCheckinsCsv = () => {
    const headers = [
      'Check-In ID',
      'Timestamp',
      'Attendee Name',
      'Google Account Email',
      'School District',
      'MOECS PIC',
      'Session Title',
      'Session Code',
      'Time Slot',
      'Room',
      'Verification Method'
    ];
    const rows = checkins.map((c) => {
      const u = users.find((usr) => recordBelongsToUser(c, usr));
      const s = sessions.find((ses) => ses.id === c.sessionId);
      return [
        c.id,
        c.timestamp,
        u?.name || c.attendeeName || 'Unknown',
        u?.email || c.googleEmail || '',
        u?.district || '',
        u?.customResponses?.picNumber || '',
        s?.title || '',
        s?.code || '',
        s?.timeSlot || '',
        s?.room || '',
        c.method
      ];
    });
    downloadCsvFile('ccisd-session-checkins-scech.csv', headers, rows);
    showToast('Downloaded Timestamped Session Check-Ins CSV.');
  };

  const exportRsvpsCsv = () => {
    const headers = ['Attendee Name', 'Google Email', 'School District', 'Session Title', 'Track', 'Time Slot', 'Room', 'RSVP Status'];
    const rows = rsvps.map((r) => {
      const u = users.find((usr) => recordBelongsToUser(r, usr));
      const s = sessions.find((ses) => ses.id === r.sessionId);
      return [
        u?.name || r.attendeeName || '',
        u?.email || r.googleEmail || '',
        u?.district || '',
        s?.title || '',
        s?.track || '',
        s?.timeSlot || '',
        s?.room || '',
        r.status
      ];
    });
    downloadCsvFile('ccisd-session-assignments-rsvps.csv', headers, rows);
    showToast('Downloaded Session Assignments & RSVPs CSV.');
  };

  const exportSurveysCsv = () => {
    const headers = ['Session Title', 'Attendee Name', 'Google Email', 'Rating (1-5)', 'Feedback Comment', 'Submitted At'];
    const rows = engagement.surveys.map((srv) => {
      const u = users.find((usr) => recordBelongsToUser(srv, usr));
      const s = sessions.find((ses) => ses.id === srv.sessionId);
      return [
        s?.title || '',
        u?.name || srv.attendeeName || 'Attendee',
        u?.email || srv.googleEmail || '',
        srv.rating,
        srv.comment,
        srv.createdAt
      ];
    });
    downloadCsvFile('ccisd-session-feedback-surveys.csv', headers, rows);
    showToast('Downloaded Session Surveys CSV.');
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesDistrict = districtFilter === 'ALL' || u.district === districtFilter;
      const q = userSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.district.toLowerCase().includes(q);
      return matchesDistrict && matchesQuery;
    });
  }, [users, districtFilter, userSearch]);

  const districtBreakdown = useMemo(() => {
    const counts = {};
    users.forEach((u) => {
      counts[u.district] = (counts[u.district] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [users]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-12 gap-6">
        {/* LEFT ADMIN SIDEBAR */}
        <aside className="lg:col-span-3 space-y-3">
          <div className={`${cardClass} rounded-2xl p-4 space-y-2.5`}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                CCISD Admin Console
              </span>
              <Shield className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex items-center gap-2.5">
              <GoogleUserAvatar user={currentAdmin} size={36} showGoogleBadge={true} />
              <div className="min-w-0">
                <div className="text-sm font-extrabold truncate">{currentAdmin.name}</div>
                <div className="text-[11px] opacity-75 truncate">{currentAdmin.email}</div>
              </div>
            </div>
          </div>

          <nav className={`${cardClass} rounded-2xl p-2 space-y-1`}>
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setAdminTab(item.id)}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2.5 text-left ${
                    active
                      ? 'bg-amber-400 text-slate-950 font-extrabold shadow-sm'
                      : 'hover:bg-indigo-500/15 opacity-85 hover:opacity-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={onSwitchGoogleAccount}
              className="flex-1 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1.5"
            >
              <GoogleLogoSVG className="w-3.5 h-3.5" /> Switch
            </button>
            <button
              onClick={onOpenResetModal}
              className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[11px] font-bold flex items-center justify-center gap-1"
              title="Reset demo data"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              onClick={onLogout}
              className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-bold flex items-center justify-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" /> Exit
            </button>
          </div>
        </aside>

        {/* RIGHT ADMIN WORKSPACE */}
        <section className="lg:col-span-9 space-y-6">
          {/* ================================================================
              ADMIN TAB 0: BI-DIRECTIONAL GOOGLE SHEETS DATABASE & Code.gs STUDIO
          ================================================================ */}
          {adminTab === 'sheets-db' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-black flex items-center gap-2.5">
                    <Database className="w-6 h-6 text-emerald-400" />
                    Bi-Directional Google Sheets Database Studio
                  </h1>
                  <p className="text-xs opacity-80 mt-0.5">
                    Connect a 14-tab Google Sheet workbook as the live single source of truth for sessions, speakers, schedules, people, check-ins, and branding.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyCodeGs}
                    className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow"
                  >
                    {copiedCodeGs ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedCodeGs ? 'Copied Code.gs!' : 'Copy Code.gs Backend'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCodeGs}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" /> Download Code.gs
                  </button>
                </div>
              </div>

              {/* Connection & Live Sync Controls Card */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        sheetSyncStatus === 'live'
                          ? 'bg-emerald-400 animate-pulse'
                          : sheetSyncStatus === 'syncing' || sheetSyncStatus === 'connecting'
                          ? 'bg-sky-400 animate-ping'
                          : sheetSyncStatus === 'error'
                          ? 'bg-rose-400'
                          : 'bg-amber-300'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-black">
                        {sheetSyncStatus === 'live'
                          ? 'Connected — Live Bi-Directional Google Sheet Sync Active'
                          : sheetSyncStatus === 'syncing'
                          ? `Writing Granular Row Change to Google Sheet (${pendingWritesCount} active)...`
                          : sheetSyncStatus === 'connecting'
                          ? 'Connecting & Reading 14-Tab Google Sheet Workbook...'
                          : sheetSyncStatus === 'error'
                          ? 'Connection Error — Check Apps Script Deployment Permissions'
                          : 'Awaiting Google Apps Script Web App URL'}
                      </div>
                      <div className="text-[11px] opacity-75">
                        {sheetLastSyncedAt
                          ? `Last synced: ${new Date(sheetLastSyncedAt).toLocaleTimeString()} • Workbook Version: ${
                              sheetVersion || 'Initial'
                            }`
                          : 'Using built-in CCISD preview cache until you paste your deployed Google Sheet Web App URL below.'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <label className="flex items-center gap-1.5 font-bold cursor-pointer px-2.5 py-1.5 rounded-xl bg-slate-950/60 border border-sky-300/20">
                      <input
                        type="checkbox"
                        checked={autoPollEnabled}
                        onChange={(e) => setAutoPollEnabled(e.target.checked)}
                      />
                      Live 6s Sheet Polling
                    </label>
                    {sheetWebAppUrl && (
                      <button
                        type="button"
                        onClick={onForceSyncSheet}
                        className="px-3 py-2 rounded-xl bg-emerald-400 text-slate-950 font-extrabold flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Force Sync Now
                      </button>
                    )}
                  </div>
                </div>

                {sheetSyncError && (
                  <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-400/50 text-rose-100 text-xs font-semibold">
                    <strong>Diagnostics:</strong> {sheetSyncError} — Ensure your Apps Script Web App is deployed with <em>Execute as: Me</em> and <em>Who has access: Anyone</em>.
                  </div>
                )}

                {/* Web App URL Input */}
                <div className="space-y-1.5 text-xs">
                  <label className="font-extrabold text-amber-300 block">
                    Google Apps Script Web App URL (ends in /exec):
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/40 text-white font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => onSaveSheetWebAppUrl(urlDraft)}
                      className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold shrink-0 flex items-center justify-center gap-1.5"
                    >
                      <Link2 className="w-4 h-4" /> Connect & Sync Sheet
                    </button>
                    {sheetWebAppUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setUrlDraft('');
                          onSaveSheetWebAppUrl('');
                        }}
                        className="px-3 py-2.5 rounded-xl bg-rose-500/20 text-rose-200 font-bold shrink-0"
                      >
                        Disconnect
                      </button>
                    )}
                  </div>
                </div>

                {/* One-Click 14-Tab Initializer / Seeder */}
                <div className="pt-3 border-t border-sky-200/15 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="opacity-85">
                    <strong>First time connecting a blank Google Sheet?</strong> Click to auto-create all 14 tabs, frozen headers, and seed CCISD data:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onInitializeRemoteWorkbook(false)}
                      className="px-3.5 py-2 rounded-xl bg-teal-400 text-slate-950 font-extrabold flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Initialize & Seed Empty Tabs
                    </button>
                    <button
                      type="button"
                      onClick={() => onInitializeRemoteWorkbook(true)}
                      className="px-3 py-2 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-300/40 text-indigo-100 font-bold"
                    >
                      Push Current App State to All 14 Tabs
                    </button>
                  </div>
                </div>
              </div>

              {/* All 14 Workbook Tabs Live Schema & Row Counts */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold">
                    14-Tab Google Sheet Workbook Schema & Live Record Counts
                  </h2>
                  <span className="text-xs opacity-75">Every tab edits the live website</span>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  {WORKBOOK_TAB_SPECS.map((t) => (
                    <div
                      key={t.name}
                      className={`${subtleCardClass} rounded-xl p-3 flex flex-col justify-between gap-1.5`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-black text-amber-300 truncate">
                          {t.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold text-[11px] shrink-0">
                          {tabRowCounts[t.name] ?? 0} rows
                        </span>
                      </div>
                      <div className="text-[11px] opacity-75 leading-snug">{t.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step-by-Step Deployment Guide & Code.gs Viewer */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-4 text-xs`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-teal-300">
                    Step-by-Step Google Sheet Setup & Deployment Guide (3 Minutes)
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowCodeGsViewer((prev) => !prev)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold border border-slate-600"
                  >
                    {showCodeGsViewer ? 'Hide Code.gs Source' : 'Inspect Full Code.gs Source'}
                  </button>
                </div>

                <ol className="space-y-2 list-decimal list-inside leading-relaxed opacity-95">
                  <li>
                    Create a new blank Google Sheet in CCISD Google Drive (e.g.,{' '}
                    <strong>CCISD Constellation Inservice 2026 Database</strong>).
                  </li>
                  <li>
                    Inside the Google Sheet, click <strong>Extensions → Apps Script</strong>, delete any starter function in <code>Code.gs</code>, and paste the copied{' '}
                    <strong>Code.gs Backend</strong> (use the gold <em>Copy Code.gs Backend</em> button above). Click <strong>Save</strong>.
                  </li>
                  <li>
                    Click <strong>Deploy → New deployment</strong>, choose type{' '}
                    <strong>Web app</strong>, set <em>Execute as:</em> <strong>Me</strong>, and set{' '}
                    <em>Who has access:</em> <strong>Anyone</strong> (required so your website can read/write rows without CORS blocks). Click <strong>Deploy</strong> and authorize Drive + Sheets permissions.
                  </li>
                  <li>
                    Copy the generated <strong>Web app URL</strong> (ending in <code>/exec</code>), paste it into the field above, click <strong>Connect & Sync Sheet</strong>, and then click <strong>Initialize & Seed Empty Tabs</strong>.
                  </li>
                  <li>
                    <em>Optional Instant Cell-Edit Trigger:</em> Reload your Google Sheet, open the new top menu <strong>CCISD Conference DB → 2. Enable Live Edit Sync Trigger</strong> so adding or deleting rows directly inside Google Sheets bumps the live website version immediately!
                  </li>
                </ol>

                {showCodeGsViewer && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-amber-300">
                        Code.gs (Google Apps Script V8 — LockService + Drive Image Uploader + 14 Tabs)
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCodeGs}
                        className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-extrabold"
                      >
                        Copy All
                      </button>
                    </div>
                    <pre className="p-4 rounded-2xl bg-slate-950 border border-indigo-400/30 text-slate-200 font-mono text-[11px] overflow-x-auto max-h-96 overflow-y-auto leading-relaxed">
                      {GOOGLE_APPS_SCRIPT_CODE_GS}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ADMIN TAB 1: ANALYTICS & INSIGHTS */}
          {adminTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-black">Conference Analytics & Attendance Overview</h1>
                  <p className="text-xs opacity-75">
                    Full visibility across all Google-authenticated attendees, session schedules, and verified check-ins.
                  </p>
                </div>
                <button
                  onClick={exportCheckinsCsv}
                  className="px-4 py-2.5 rounded-xl bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" /> Export SCECH Check-Ins CSV
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className={`${cardClass} rounded-2xl p-4`}>
                  <div className="text-xs opacity-70">Google Accounts</div>
                  <div className="text-2xl font-black text-amber-400 mt-1">{users.length}</div>
                  <div className="text-[11px] opacity-70">
                    Cap: {branding.overallCapacity} ({users.filter((u) => u.status === 'waitlisted').length} waitlisted)
                  </div>
                </div>
                <div className={`${cardClass} rounded-2xl p-4`}>
                  <div className="text-xs opacity-70">Active Sessions</div>
                  <div className="text-2xl font-black text-teal-400 mt-1">{sessions.length}</div>
                  <div className="text-[11px] opacity-70">{sessionTracks.length} editable tracks</div>
                </div>
                <div className={`${cardClass} rounded-2xl p-4`}>
                  <div className="text-xs opacity-70">Personal RSVPs</div>
                  <div className="text-2xl font-black text-indigo-400 mt-1">{rsvps.length}</div>
                  <div className="text-[11px] opacity-70">Saved across user schedules</div>
                </div>
                <div className={`${cardClass} rounded-2xl p-4`}>
                  <div className="text-xs opacity-70">Verified Check-Ins</div>
                  <div className="text-2xl font-black text-emerald-400 mt-1">{checkins.length}</div>
                  <div className="text-[11px] opacity-70">6-char code & admin</div>
                </div>
              </div>

              <div className={`${cardClass} rounded-2xl p-5 space-y-4`}>
                <h2 className="text-base font-extrabold">Per-Session RSVPs vs. Verified Check-Ins</h2>
                <div className="space-y-3">
                  {sessions.map((s) => {
                    const rsvpCnt = rsvps.filter((r) => r.sessionId === s.id && r.status === 'confirmed').length;
                    const chkCnt = checkins.filter((c) => c.sessionId === s.id).length;
                    const pct = Math.min(100, Math.round((rsvpCnt / Math.max(1, s.capacity)) * 100));

                    return (
                      <div key={s.id} className={`${subtleCardClass} rounded-xl p-3.5 space-y-2`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-extrabold">{s.title}</span>
                            <span className="opacity-70"> • {s.room} ({s.timeSlot})</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-black px-2 py-0.5 rounded bg-amber-400/20 text-amber-300">
                              Code: {s.code}
                            </span>
                            <span>
                              RSVPs: <strong>{rsvpCnt}/{s.capacity}</strong>
                            </span>
                            <span className="text-emerald-400">
                              Checked In: <strong>{chkCnt}</strong>
                            </span>
                            <button
                              onClick={() => onOpenRoomCodeSheet(s)}
                              className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-extrabold flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3" /> Code Sheet
                            </button>
                          </div>
                        </div>
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full bg-gradient-to-r from-teal-400 to-indigo-400"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                <h2 className="text-base font-extrabold">Registrations by School District</h2>
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                  {districtBreakdown.map(([dist, count]) => (
                    <div
                      key={dist}
                      className={`${subtleCardClass} rounded-xl px-3.5 py-2.5 flex items-center justify-between`}
                    >
                      <span className="font-semibold truncate pr-2">{dist}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-extrabold">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ADMIN TAB 2: GOOGLE ACCOUNTS, ROSTER & USER COORDINATION */}
          {adminTab === 'registrations' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-black">Google Account Roster & User Coordination</h1>
                  <p className="text-xs opacity-75">
                    Pre-register Google Workspace emails, grant/revoke Admin privileges, manage waitlists, or import CSV rosters.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" /> Import CSV
                    <input
                      type="file"
                      accept=".csv"
                      className="hidden"
                      onChange={(e) => handleCsvRosterImport(e.target.files?.[0])}
                    />
                  </label>
                  <button
                    onClick={exportRegistrationsCsv}
                    className="px-3.5 py-2 rounded-xl bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Roster CSV
                  </button>
                </div>
              </div>

              {/* Pre-Authorize Google Account Card */}
              <div className={`${cardClass} rounded-2xl p-4 space-y-3`}>
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <GoogleLogoSVG className="w-3.5 h-3.5" /> Pre-Register Attendee or Co-Admin Google Account
                </div>
                <div className="grid sm:grid-cols-2 md:grid-cols-5 gap-2.5 text-xs">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={newUserForm.name}
                    onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <input
                    type="email"
                    placeholder="Google / Workspace Email"
                    value={newUserForm.email}
                    onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <select
                    value={newUserForm.district}
                    onChange={(e) => setNewUserForm({ ...newUserForm, district: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  >
                    {CCISD_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newUserForm.role}
                    onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  >
                    <option value="attendee">Attendee</option>
                    <option value="admin">CCISD Admin</option>
                  </select>
                  <button
                    onClick={() => {
                      if (!newUserForm.name.trim() || !newUserForm.email.trim()) {
                        showToast('Name and Google Account Email are required.', 'error');
                        return;
                      }
                      if (
                        users.some(
                          (u) => u.email.toLowerCase() === newUserForm.email.trim().toLowerCase()
                        )
                      ) {
                        showToast('That Google Email already exists in the roster.', 'error');
                        return;
                      }
                      const created = {
                        id: `usr-${Date.now()}`,
                        name: newUserForm.name.trim(),
                        email: newUserForm.email.trim().toLowerCase(),
                        role: newUserForm.role,
                        district: newUserForm.district,
                        authProvider: 'google.com',
                        googleVerified: false,
                        status: 'confirmed',
                        registeredAt: new Date().toISOString(),
                        customResponses: {}
                      };
                      setUsers((prev) => [...prev, created]);
                      dispatchSheetMutation('upsertRow', {
                        tab: 'People_Users',
                        keyColumn: 'User_ID',
                        secondaryEmailMatch: true,
                        rowObj: serializeUserToSheetRow(created)
                      });
                      setNewUserForm({ ...newUserForm, name: '', email: '' });
                      showToast(
                        `Saved ${created.email} (${created.role}) to People_Users! When they sign in with Google, their schedule & role will load automatically.`
                      );
                    }}
                    className="px-3 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold flex items-center justify-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add Google User
                  </button>
                </div>
              </div>

              <div className={`${cardClass} rounded-2xl p-4 flex flex-col sm:flex-row gap-3`}>
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search by name, Google email, or district..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white text-xs"
                />
                <select
                  value={districtFilter}
                  onChange={(e) => setDistrictFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white text-xs"
                >
                  <option value="ALL">All School Districts</option>
                  {CCISD_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className={`${cardClass} rounded-2xl overflow-x-auto`}>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-indigo-400/20 uppercase text-[11px] opacity-75">
                    <tr>
                      <th className="p-3.5">Google Account & Name</th>
                      <th className="p-3.5">School District</th>
                      <th className="p-3.5">Role</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Personal Schedule</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-400/10">
                    {filteredUsers.map((u) => {
                      const uRsvps = rsvps.filter((r) => recordBelongsToUser(r, u)).length;
                      const uChks = checkins.filter((c) => recordBelongsToUser(c, u)).length;
                      return (
                        <tr key={u.id}>
                          <td className="p-3.5">
                            <div className="flex items-center gap-2.5">
                              <GoogleUserAvatar user={u} size={32} showGoogleBadge={true} />
                              <div>
                                <div className="font-extrabold">{u.name}</div>
                                <div className="opacity-75">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5">{u.district}</td>
                          <td className="p-3.5">
                            <button
                              onClick={() => {
                                if (u.id === currentAdmin.id) {
                                  showToast('You cannot remove your own active Admin role.', 'warning');
                                  return;
                                }
                                const nextRole = u.role === 'admin' ? 'attendee' : 'admin';
                                const updated = { ...u, role: nextRole };
                                setUsers((prev) =>
                                  prev.map((item) => (item.id === u.id ? updated : item))
                                );
                                dispatchSheetMutation('upsertRow', {
                                  tab: 'People_Users',
                                  keyColumn: 'User_ID',
                                  secondaryEmailMatch: true,
                                  rowObj: serializeUserToSheetRow(updated)
                                });
                                showToast(`Updated ${u.email} role to ${nextRole}.`);
                              }}
                              className={`px-2.5 py-1 rounded-lg font-bold ${
                                u.role === 'admin'
                                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {u.role === 'admin' ? 'CCISD Admin' : 'Attendee'}
                            </button>
                          </td>
                          <td className="p-3.5">
                            <button
                              onClick={() => {
                                const nextStatus = u.status === 'confirmed' ? 'waitlisted' : 'confirmed';
                                const updated = { ...u, status: nextStatus };
                                setUsers((prev) =>
                                  prev.map((item) => (item.id === u.id ? updated : item))
                                );
                                dispatchSheetMutation('upsertRow', {
                                  tab: 'People_Users',
                                  keyColumn: 'User_ID',
                                  secondaryEmailMatch: true,
                                  rowObj: serializeUserToSheetRow(updated)
                                });
                              }}
                              className={`px-2.5 py-1 rounded-lg font-bold capitalize ${
                                u.status === 'confirmed'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {u.status}
                            </button>
                          </td>
                          <td className="p-3.5">
                            <span className="font-semibold">{uRsvps} Saved</span> •{' '}
                            <span className="text-emerald-400 font-bold">{uChks} Checked In</span>
                          </td>
                          <td className="p-3.5 text-right">
                            {u.id !== currentAdmin.id && (
                              <button
                                onClick={() => {
                                  setUsers((prev) => prev.filter((item) => item.id !== u.id));
                                  setRsvps((prev) => prev.filter((r) => !recordBelongsToUser(r, u)));
                                  setCheckins((prev) => prev.filter((c) => !recordBelongsToUser(c, u)));
                                  dispatchSheetMutation('deleteRow', {
                                    tab: 'People_Users',
                                    match: { User_ID: u.id }
                                  });
                                  dispatchSheetMutation('deleteRow', {
                                    tab: 'Schedules_RSVPs',
                                    match: { Google_Email: u.email.toLowerCase() }
                                  });
                                  dispatchSheetMutation('deleteRow', {
                                    tab: 'CheckIns',
                                    match: { Google_Email: u.email.toLowerCase() }
                                  });
                                  showToast(`Removed ${u.email} from People_Users.`, 'info');
                                }}
                                className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/20"
                                title="Delete user"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================
              ADMIN TAB 3: SESSIONS, SPEAKERS DIRECTORY, TRACKS & ASSIGNMENTS
          ================================================================ */}
          {adminTab === 'sessions' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-black">
                    Sessions, Speakers Directory, Tracks & User Assignments
                  </h1>
                  <p className="text-xs opacity-75">
                    Backed directly by the <code>Tracks</code>, <code>Speakers</code>, <code>Sessions</code>, and <code>Schedules_RSVPs</code> tabs.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      setEditingSpeaker({
                        id: '',
                        name: '',
                        titleRole: '',
                        organization: 'Copper Country ISD',
                        bio: '',
                        email: ''
                      })
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-teal-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md"
                  >
                    <Mic className="w-4 h-4" /> + Add Speaker
                  </button>
                  <button
                    onClick={() =>
                      setEditingSession({
                        id: '',
                        title: '',
                        speakerIds: speakers[0]?.id || '',
                        speaker: speakers[0]?.name || '',
                        speakerBio: '',
                        timeSlot: '10:00 AM - 11:15 AM',
                        room: floorRooms[0]?.name || 'Room 104',
                        track: sessionTracks[0] || 'General',
                        capacity: 40,
                        code: generateSixCharCode(),
                        resourcesUrl: '',
                        description: ''
                      })
                    }
                    className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md"
                  >
                    <Plus className="w-4 h-4" /> Create New Session
                  </button>
                </div>
              </div>

              {/* 1. CONFERENCE TRACKS MANAGER */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-amber-300">
                      1. Conference Tracks Manager
                    </h2>
                    <p className="text-xs opacity-75">
                      Add, rename, or remove tracks. Renaming a track automatically updates all sessions in that track.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newTrackInput}
                    onChange={(e) => setNewTrackInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newTrackInput.trim()) {
                        onAddTrack(newTrackInput);
                        setNewTrackInput('');
                      }
                    }}
                    placeholder="New track title (e.g. Career & Technical Ed)"
                    className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white text-xs"
                  />
                  <button
                    onClick={() => {
                      if (newTrackInput.trim()) {
                        onAddTrack(newTrackInput);
                        setNewTrackInput('');
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add Track
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {sessionTracks.map((track) => {
                    const count = sessions.filter((s) => s.track === track).length;
                    const isEditing = editingTrackName === track;

                    return (
                      <div
                        key={track}
                        className={`${subtleCardClass} rounded-xl p-3 flex items-center justify-between gap-2 text-xs`}
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-1.5 flex-1">
                            <input
                              type="text"
                              value={editingTrackValue}
                              onChange={(e) => setEditingTrackValue(e.target.value)}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-amber-400 text-white text-xs"
                            />
                            <button
                              onClick={() => {
                                onRenameTrack(track, editingTrackValue);
                                setEditingTrackName(null);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-extrabold"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingTrackName(null)}
                              className="px-2 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <div className="truncate">
                              <span className="font-bold">{track}</span>{' '}
                              <span className="opacity-65">({count} sessions)</span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => {
                                  setEditingTrackName(track);
                                  setEditingTrackValue(track);
                                }}
                                className="p-1.5 rounded-lg hover:bg-indigo-500/20 text-indigo-300"
                                title="Rename track"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onDeleteTrack(track)}
                                className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300"
                                title="Delete track"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 1B. DEDICATED SPEAKERS DIRECTORY (`Speakers` TAB) */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-4`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-indigo-300 flex items-center gap-2">
                      <Mic className="w-4 h-4" /> Speakers Directory (<code>Speakers</code> Sheet Tab — {speakers.length})
                    </h2>
                    <p className="text-xs opacity-75">
                      Edit presenter bios and titles in one place; linked sessions automatically display updated speaker bios on the live site.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingSpeaker({
                        id: '',
                        name: '',
                        titleRole: '',
                        organization: 'Copper Country ISD',
                        bio: '',
                        email: ''
                      })
                    }
                    className="px-3 py-1.5 rounded-xl bg-indigo-400 text-slate-950 font-extrabold text-xs flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Speaker
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                  {speakers.map((sp) => (
                    <div
                      key={sp.id}
                      className={`${subtleCardClass} rounded-xl p-3.5 flex items-start justify-between gap-2`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="font-extrabold text-sm truncate">{sp.name}</div>
                        <div className="text-amber-300 font-semibold truncate">
                          {[sp.titleRole, sp.organization].filter(Boolean).join(' • ')}
                        </div>
                        {sp.bio && <p className="opacity-80 line-clamp-2">{sp.bio}</p>}
                        <div className="text-[11px] font-mono opacity-60">ID: {sp.id}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingSpeaker({ ...sp })}
                          className="p-1.5 rounded-lg hover:bg-indigo-500/20 text-indigo-300"
                          title="Edit speaker"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSpeakers((prev) => prev.filter((item) => item.id !== sp.id));
                            dispatchSheetMutation('deleteRow', {
                              tab: 'Speakers',
                              match: { Speaker_ID: sp.id }
                            });
                            showToast(`Removed speaker "${sp.name}" from Speakers tab.`, 'info');
                          }}
                          className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300"
                          title="Delete speaker"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. MANUALLY ASSIGN USERS TO A SESSION */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-4`}>
                <div>
                  <h2 className="text-base font-extrabold text-teal-300">
                    2. Manually Assign Users to a Session
                  </h2>
                  <p className="text-xs opacity-75">
                    Enroll any registered user directly into a session or review and remove current room assignments.
                  </p>
                </div>

                <div className="grid md:grid-cols-12 gap-3 items-end text-xs">
                  <div className="md:col-span-5 space-y-1">
                    <label className="font-bold block">Select Google User:</label>
                    <select
                      value={assignUserId}
                      onChange={(e) => setAssignUserId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    >
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} — {u.email} ({u.district})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-5 space-y-1">
                    <label className="font-bold block">Select Target Session:</label>
                    <select
                      value={assignSessionId}
                      onChange={(e) => {
                        setAssignSessionId(e.target.value);
                        setRosterViewSessionId(e.target.value);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    >
                      {sessions.map((s) => (
                        <option key={s.id} value={s.id}>
                          [{s.timeSlot}] {s.title} ({s.room})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <button
                      onClick={() => onAdminAssignSession(assignUserId, assignSessionId)}
                      className="w-full py-2.5 px-3 rounded-xl bg-teal-400 text-slate-950 font-extrabold flex items-center justify-center gap-1"
                    >
                      <UserPlus className="w-4 h-4" /> Assign
                    </button>
                  </div>
                </div>

                {/* Assigned Users Roster for Selected Session */}
                <div className="pt-2 border-t border-indigo-400/15 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold">
                      Assigned Roster for:{' '}
                      <span className="text-amber-300">
                        {sessions.find((s) => s.id === rosterViewSessionId)?.title}
                      </span>
                    </span>
                    <select
                      value={rosterViewSessionId}
                      onChange={(e) => setRosterViewSessionId(e.target.value)}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-indigo-400/30 text-white text-xs"
                    >
                      {sessions.map((s) => (
                        <option key={s.id} value={s.id}>
                          View Roster: {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {rsvps
                      .filter((r) => r.sessionId === rosterViewSessionId)
                      .map((r) => {
                        const u =
                          users.find((usr) => recordBelongsToUser(r, usr)) || null;
                        const displayName = u?.name || r.attendeeName || r.googleEmail;
                        const displaySub = u?.district || r.googleEmail || 'Pre-loaded via Sheet';
                        if (!displayName) return null;
                        return (
                          <div
                            key={r.id || `${r.userId}-${r.googleEmail}-${r.sessionId}`}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-indigo-400/25 text-xs"
                          >
                            <span className="font-bold">{displayName}</span>
                            <span className="opacity-65 text-[11px]">({displaySub})</span>
                            <button
                              onClick={() => {
                                if (u) {
                                  onAdminRemoveSessionAssignment(u.id, rosterViewSessionId);
                                } else {
                                  setRsvps((prev) => prev.filter((item) => item !== r));
                                  dispatchSheetMutation('deleteRow', {
                                    tab: 'Schedules_RSVPs',
                                    match: r.id
                                      ? { RSVP_ID: r.id }
                                      : { Google_Email: r.googleEmail, Session_ID: rosterViewSessionId }
                                  });
                                }
                              }}
                              className="text-rose-300 hover:text-rose-200"
                              title="Unassign from session"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    {rsvps.filter((r) => r.sessionId === rosterViewSessionId).length === 0 && (
                      <span className="text-xs opacity-60">No users assigned to this session yet.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. SESSION LIST & EDITOR */}
              <div className="space-y-3">
                {sessions.map((s) => {
                  const rawSes = rawSessions.find((item) => item.id === s.id) || s;
                  const rsvpCount = rsvps.filter(
                    (r) => r.sessionId === s.id && r.status === 'confirmed'
                  ).length;
                  return (
                    <div
                      key={s.id}
                      className={`${cardClass} rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="px-2.5 py-0.5 rounded-lg bg-teal-500/20 text-teal-300 font-bold">
                            {s.track}
                          </span>
                          <span className="font-bold text-amber-300">{s.timeSlot}</span>
                          <span>• {s.room}</span>
                          <span className="px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 font-mono font-black">
                            6-Char Code: {s.code}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold">{s.title}</h3>
                        <div className="text-xs opacity-80">
                          {s.speaker} • Reserved: <strong>{rsvpCount}/{s.capacity}</strong>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => onOpenRoomCodeSheet(s)}
                          className="px-3 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
                        >
                          <Printer className="w-4 h-4" /> Session Code Sheet
                        </button>
                        <button
                          onClick={() => setEditingSession({ ...rawSes })}
                          className="px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 font-bold text-xs flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => {
                            setSessions((prev) => prev.filter((item) => item.id !== s.id));
                            setRsvps((prev) => prev.filter((r) => r.sessionId !== s.id));
                            setCheckins((prev) => prev.filter((c) => c.sessionId !== s.id));
                            dispatchSheetMutation('deleteRow', {
                              tab: 'Sessions',
                              match: { Session_ID: s.id }
                            });
                            dispatchSheetMutation('deleteRow', {
                              tab: 'Schedules_RSVPs',
                              match: { Session_ID: s.id }
                            });
                            showToast(`Deleted session "${s.title}" from Sessions tab.`, 'info');
                          }}
                          className="p-2 rounded-xl text-rose-300 hover:bg-rose-500/20"
                          title="Delete session"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Speaker Create/Edit Modal (`Speakers` Tab) */}
              {editingSpeaker && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                  <div className="bg-slate-900 border border-indigo-400/30 text-white rounded-3xl max-w-lg w-full p-6 space-y-4 my-8">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-black">
                        {editingSpeaker.id ? 'Edit Speaker Record' : 'Add Speaker to Directory'}
                      </h3>
                      <button onClick={() => setEditingSpeaker(null)}>
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-bold block">Speaker Name(s) *</label>
                        <input
                          type="text"
                          value={editingSpeaker.name}
                          onChange={(e) =>
                            setEditingSpeaker({ ...editingSpeaker, name: e.target.value })
                          }
                          placeholder="Dr. Carla Kangas"
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold block">Title / Role</label>
                        <input
                          type="text"
                          value={editingSpeaker.titleRole}
                          onChange={(e) =>
                            setEditingSpeaker({ ...editingSpeaker, titleRole: e.target.value })
                          }
                          placeholder="Instructional Coach"
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold block">Organization / District</label>
                        <input
                          type="text"
                          value={editingSpeaker.organization}
                          onChange={(e) =>
                            setEditingSpeaker({ ...editingSpeaker, organization: e.target.value })
                          }
                          placeholder="Copper Country ISD"
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>
                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-bold block">Presenter Email (Optional)</label>
                        <input
                          type="email"
                          value={editingSpeaker.email}
                          onChange={(e) =>
                            setEditingSpeaker({ ...editingSpeaker, email: e.target.value })
                          }
                          placeholder="presenter@ccisd.net"
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>
                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-bold block">Speaker Bio (Auto-syncs to linked sessions)</label>
                        <textarea
                          rows={3}
                          value={editingSpeaker.bio}
                          onChange={(e) =>
                            setEditingSpeaker({ ...editingSpeaker, bio: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        onClick={() => setEditingSpeaker(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (!editingSpeaker.name.trim()) {
                            showToast('Speaker name is required.', 'error');
                            return;
                          }
                          const spkObj = {
                            ...editingSpeaker,
                            id: editingSpeaker.id || `spk-${Date.now()}`,
                            name: editingSpeaker.name.trim()
                          };
                          if (editingSpeaker.id) {
                            setSpeakers((prev) =>
                              prev.map((item) => (item.id === spkObj.id ? spkObj : item))
                            );
                          } else {
                            setSpeakers((prev) => [...prev, spkObj]);
                          }
                          dispatchSheetMutation('upsertRow', {
                            tab: 'Speakers',
                            keyColumn: 'Speaker_ID',
                            rowObj: {
                              Speaker_ID: spkObj.id,
                              Speaker_Name: spkObj.name,
                              Title_Role: spkObj.titleRole || '',
                              Organization_District: spkObj.organization || '',
                              Speaker_Bio: spkObj.bio || '',
                              Email: spkObj.email || ''
                            }
                          });
                          setEditingSpeaker(null);
                          showToast(`Saved "${spkObj.name}" to Speakers tab.`);
                        }}
                        className="px-5 py-2 rounded-xl bg-teal-400 text-slate-950 text-xs font-extrabold"
                      >
                        Save Speaker
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Session Create/Edit Modal (`Sessions` Tab) */}
              {editingSession && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                  <div className="bg-slate-900 border border-indigo-400/30 text-white rounded-3xl max-w-xl w-full p-6 space-y-4 my-8">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-black">
                        {editingSession.id ? 'Edit Session' : 'Create New Session'}
                      </h3>
                      <button onClick={() => setEditingSession(null)}>
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-bold block">Session Title</label>
                        <input
                          type="text"
                          value={editingSession.title}
                          onChange={(e) =>
                            setEditingSession({ ...editingSession, title: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-teal-300 block">
                          Link Speaker from Directory
                        </label>
                        <select
                          value={editingSession.speakerIds || ''}
                          onChange={(e) => {
                            const spId = e.target.value;
                            const found = speakers.find((sp) => sp.id === spId);
                            setEditingSession({
                              ...editingSession,
                              speakerIds: spId,
                              speaker: found ? found.name : editingSession.speaker
                            });
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        >
                          <option value="">Custom / Unlinked Presenter</option>
                          {speakers.map((sp) => (
                            <option key={sp.id} value={sp.id}>
                              {sp.name} ({sp.id})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold block">Displayed Presenter Name(s)</label>
                        <input
                          type="text"
                          value={editingSession.speaker}
                          onChange={(e) =>
                            setEditingSession({ ...editingSession, speaker: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold block">Learning Track</label>
                        <select
                          value={editingSession.track}
                          onChange={(e) =>
                            setEditingSession({ ...editingSession, track: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        >
                          {sessionTracks.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold block">Time Slot</label>
                        <input
                          type="text"
                          value={editingSession.timeSlot}
                          onChange={(e) =>
                            setEditingSession({ ...editingSession, timeSlot: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold block">Room</label>
                        <input
                          type="text"
                          value={editingSession.room}
                          onChange={(e) =>
                            setEditingSession({ ...editingSession, room: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold block">Room Capacity</label>
                        <input
                          type="number"
                          value={editingSession.capacity}
                          onChange={(e) =>
                            setEditingSession({
                              ...editingSession,
                              capacity: Number(e.target.value || 40)
                            })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-bold text-amber-300 block">
                          6-Character Check-In Code
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            maxLength={6}
                            value={editingSession.code}
                            onChange={(e) =>
                              setEditingSession({
                                ...editingSession,
                                code: e.target.value.toUpperCase().slice(0, 6)
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-amber-400/50 font-mono uppercase font-black"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditingSession({
                                ...editingSession,
                                code: generateSixCharCode()
                              })
                            }
                            className="px-2.5 py-2 rounded-xl bg-slate-800 text-[11px] font-bold"
                          >
                            Random
                          </button>
                        </div>
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-bold block">Slides / Handouts Link (Optional)</label>
                        <input
                          type="text"
                          value={editingSession.resourcesUrl}
                          onChange={(e) =>
                            setEditingSession({ ...editingSession, resourcesUrl: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-bold block">
                          Bio Override (Leave blank to inherit from Speakers tab)
                        </label>
                        <input
                          type="text"
                          value={editingSession.speakerBio || ''}
                          onChange={(e) =>
                            setEditingSession({ ...editingSession, speakerBio: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <label className="font-bold block">Description</label>
                        <textarea
                          rows={3}
                          value={editingSession.description}
                          onChange={(e) =>
                            setEditingSession({ ...editingSession, description: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        onClick={() => setEditingSession(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          if (!editingSession.title.trim()) {
                            showToast('Session title is required.', 'error');
                            return;
                          }
                          const cleanCode =
                            (editingSession.code || '').trim().toUpperCase() ||
                            generateSixCharCode();
                          const savedSession = {
                            ...editingSession,
                            id: editingSession.id || `ses-${Date.now()}`,
                            code: cleanCode
                          };
                          if (editingSession.id) {
                            setSessions((prev) =>
                              prev.map((s) => (s.id === savedSession.id ? savedSession : s))
                            );
                            showToast(`Updated "${savedSession.title}" in Sessions tab.`);
                          } else {
                            setSessions((prev) => [...prev, savedSession]);
                            showToast(`Created "${savedSession.title}" in Sessions tab.`);
                          }
                          dispatchSheetMutation('upsertRow', {
                            tab: 'Sessions',
                            keyColumn: 'Session_ID',
                            rowObj: {
                              Session_ID: savedSession.id,
                              Title: savedSession.title,
                              Speaker_IDs: savedSession.speakerIds || '',
                              Speaker_Display_Names: savedSession.speaker || '',
                              Speaker_Bio_Override: savedSession.speakerBio || '',
                              Track_Name: savedSession.track || '',
                              Time_Slot: savedSession.timeSlot || '',
                              Room_Name: savedSession.room || '',
                              Capacity: Number(savedSession.capacity || 40),
                              CheckIn_Code_6Char: savedSession.code,
                              Resources_URL: savedSession.resourcesUrl || '',
                              Description: savedSession.description || ''
                            }
                          });
                          setEditingSession(null);
                        }}
                        className="px-5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold"
                      >
                        Save Session
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              ADMIN TAB 4: PER-SESSION 6-CHAR CODE & BACKEND MANUAL CHECK-IN
          ================================================================ */}
          {adminTab === 'checkins' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-black">Session Check-Ins & Admin Manual Override</h1>
                  <p className="text-xs opacity-75">
                    Attendees must type the 6-character code to self check-in, or you can manually check in any attendee below.
                  </p>
                </div>
                {selectedCheckinSessionId && (
                  <button
                    onClick={() => {
                      const ses = sessions.find((s) => s.id === selectedCheckinSessionId);
                      if (ses) onOpenRoomCodeSheet(ses);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md"
                  >
                    <Printer className="w-4 h-4" /> Print / Project 6-Char Code Sheet
                  </button>
                )}
              </div>

              <div className={`${cardClass} rounded-2xl p-4 grid sm:grid-cols-12 gap-3 items-center`}>
                <div className="sm:col-span-7">
                  <label className="text-xs font-bold block mb-1">Select Session Room:</label>
                  <select
                    value={selectedCheckinSessionId}
                    onChange={(e) => setSelectedCheckinSessionId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/40 text-xs sm:text-sm text-white font-semibold"
                  >
                    {sessions.map((s) => (
                      <option key={s.id} value={s.id}>
                        [{s.code}] {s.timeSlot} — {s.title} ({s.room})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-5">
                  <label className="text-xs font-bold block mb-1">Filter Attendee Roster:</label>
                  <input
                    type="text"
                    value={checkinRosterSearch}
                    onChange={(e) => setCheckinRosterSearch(e.target.value)}
                    placeholder="Filter by attendee name or district..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/40 text-xs text-white"
                  />
                </div>
              </div>

              {selectedCheckinSessionId && (
                <div className={`${subtleCardClass} rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs`}>
                  <div>
                    Active 6-Character Check-In Code for{' '}
                    <strong>{sessions.find((s) => s.id === selectedCheckinSessionId)?.title}</strong>:
                  </div>
                  <span className="px-3.5 py-1 rounded-xl bg-amber-400 text-slate-950 font-mono font-black tracking-widest text-sm">
                    {sessions.find((s) => s.id === selectedCheckinSessionId)?.code}
                  </span>
                </div>
              )}

              <div className={`${cardClass} rounded-2xl overflow-x-auto`}>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-indigo-400/20 uppercase text-[11px] opacity-75">
                    <tr>
                      <th className="p-3.5">Attendee</th>
                      <th className="p-3.5">School District</th>
                      <th className="p-3.5">Session RSVP</th>
                      <th className="p-3.5">Check-In Timestamp & Method</th>
                      <th className="p-3.5 text-right">Admin Check-In Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-400/10">
                    {users
                      .filter((u) => {
                        const q = checkinRosterSearch.trim().toLowerCase();
                        return (
                          !q ||
                          u.name.toLowerCase().includes(q) ||
                          u.district.toLowerCase().includes(q) ||
                          u.email.toLowerCase().includes(q)
                        );
                      })
                      .map((u) => {
                        const hasRsvp = rsvps.find(
                          (r) =>
                            recordBelongsToUser(r, u) &&
                            r.sessionId === selectedCheckinSessionId
                        );
                        const chk = checkins.find(
                          (c) =>
                            recordBelongsToUser(c, u) &&
                            c.sessionId === selectedCheckinSessionId
                        );
                        return (
                          <tr key={u.id}>
                            <td className="p-3.5">
                              <div className="font-bold">{u.name}</div>
                              <div className="opacity-70">{u.email}</div>
                            </td>
                            <td className="p-3.5">{u.district}</td>
                            <td className="p-3.5">
                              {hasRsvp ? (
                                <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold capitalize">
                                  {hasRsvp.status}
                                </span>
                              ) : (
                                <span className="opacity-50">Not Assigned</span>
                              )}
                            </td>
                            <td className="p-3.5">
                              {chk ? (
                                <div>
                                  <div className="text-emerald-400 font-bold">
                                    {new Date(chk.timestamp).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </div>
                                  <div className="text-[11px] opacity-70">{chk.method}</div>
                                </div>
                              ) : (
                                <span className="opacity-50">Not checked in</span>
                              )}
                            </td>
                            <td className="p-3.5 text-right">
                              <button
                                onClick={() => onAdminToggleCheckIn(u.id, selectedCheckinSessionId)}
                                className={`px-3 py-1.5 rounded-xl font-bold transition ${
                                  chk
                                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                                    : 'bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 border border-amber-400/30'
                                }`}
                              >
                                {chk ? '✓ Checked In (Undo)' : 'Admin Check In User'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================
              ADMIN TAB 5: DYNAMIC REGISTRATION FORM BUILDER & CAPACITY
          ================================================================ */}
          {adminTab === 'form-builder' && (
            <div className="space-y-5">
              <h1 className="text-2xl font-black">Dynamic Registration Form & Event Capacity</h1>

              <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                <h2 className="text-base font-extrabold">Overall Conference Headcount Cap & Waitlist</h2>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="font-bold">Maximum Confirmed Registrants:</label>
                  <input
                    type="number"
                    value={branding.overallCapacity}
                    onChange={(e) =>
                      updateBrandingSetting({
                        overallCapacity: Number(e.target.value || 400)
                      })
                    }
                    className="w-32 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white font-bold"
                  />
                  <span className="opacity-75">
                    (Synced to <code>Branding_Settings</code> tab.)
                  </span>
                </div>
              </div>

              <div className={`${cardClass} rounded-2xl p-5 space-y-4`}>
                <div>
                  <h2 className="text-base font-extrabold">Default & Custom Registration Fields</h2>
                  <p className="text-xs opacity-75">
                    <strong>Full Name</strong>, <strong>Google Email</strong>, and{' '}
                    <strong>School District</strong> are built-in required fields. Custom fields below sync with the <code>Form_Fields</code> tab:
                  </p>
                </div>

                <div className="space-y-2.5">
                  {formFields.map((f) => (
                    <div
                      key={f.id}
                      className={`${subtleCardClass} rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs`}
                    >
                      <div>
                        <div className="font-extrabold">
                          {f.label}{' '}
                          {f.required && <span className="text-rose-400">*</span>}
                        </div>
                        <div className="opacity-75">
                          Type: {f.type}
                          {f.options?.length > 0 && ` (${f.options.join(', ')})`}
                          {f.conditionalOnField &&
                            ` • Shown when "${f.conditionalOnField}" = "${f.conditionalValue}"`}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setFormFields((prev) => prev.filter((item) => item.id !== f.id));
                          dispatchSheetMutation('deleteRow', {
                            tab: 'Form_Fields',
                            match: { Field_ID: f.id }
                          });
                        }}
                        className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Field Builder */}
                <div className="pt-3 border-t border-indigo-400/15 grid sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    placeholder="Field Question / Label"
                    value={newField.label}
                    onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <select
                    value={newField.type}
                    onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  >
                    <option value="text">Short Text Input</option>
                    <option value="select">Dropdown Select</option>
                  </select>
                  {newField.type === 'select' && (
                    <input
                      type="text"
                      placeholder="Comma-separated options (e.g. K-2, 3-5, 6-8, 9-12)"
                      value={newField.optionsText}
                      onChange={(e) => setNewField({ ...newField, optionsText: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  )}
                  <select
                    value={newField.conditionalOnField}
                    onChange={(e) =>
                      setNewField({ ...newField, conditionalOnField: e.target.value })
                    }
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  >
                    <option value="">Always Visible (No Condition)</option>
                    {formFields.map((f) => (
                      <option key={f.id} value={f.id}>
                        Conditional on: {f.label}
                      </option>
                    ))}
                  </select>
                  {newField.conditionalOnField && (
                    <input
                      type="text"
                      placeholder="Trigger value (exact match)"
                      value={newField.conditionalValue}
                      onChange={(e) =>
                        setNewField({ ...newField, conditionalValue: e.target.value })
                      }
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  )}
                  <label className="flex items-center gap-2 font-bold">
                    <input
                      type="checkbox"
                      checked={newField.required}
                      onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                    />
                    Required Field
                  </label>
                  <button
                    onClick={() => {
                      if (!newField.label.trim()) {
                        showToast('Please enter a field label.', 'error');
                        return;
                      }
                      const created = {
                        id: `fld-${Date.now()}`,
                        label: newField.label.trim(),
                        type: newField.type,
                        required: newField.required,
                        options:
                          newField.type === 'select'
                            ? newField.optionsText
                                .split(',')
                                .map((o) => o.trim())
                                .filter(Boolean)
                            : [],
                        conditionalOnField: newField.conditionalOnField,
                        conditionalValue: newField.conditionalValue.trim()
                      };
                      const nextOrder = formFields.length + 1;
                      setFormFields((prev) => [...prev, created]);
                      dispatchSheetMutation('upsertRow', {
                        tab: 'Form_Fields',
                        keyColumn: 'Field_ID',
                        rowObj: {
                          Field_ID: created.id,
                          Field_Label: created.label,
                          Field_Type: created.type,
                          Is_Required: created.required ? 'TRUE' : 'FALSE',
                          Dropdown_Options_CSV: created.options.join(', '),
                          Conditional_Parent_Field_ID: created.conditionalOnField,
                          Conditional_Trigger_Value: created.conditionalValue,
                          Sort_Order: nextOrder
                        }
                      });
                      setNewField({
                        label: '',
                        type: 'text',
                        required: false,
                        optionsText: '',
                        conditionalOnField: '',
                        conditionalValue: ''
                      });
                      showToast(`Added registration field "${created.label}" to Form_Fields tab.`);
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold"
                  >
                    + Add Form Field
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              ADMIN TAB 6: BRANDING & VISUAL THEME STUDIO (GOOGLE DRIVE UPLOADS)
          ================================================================ */}
          {adminTab === 'branding' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black">Branding & Visual Theme Studio</h1>
                <p className="text-xs opacity-75">
                  Uploaded graphics save to Google Drive via Apps Script and store clean shareable image URLs in <code>Branding_Settings</code> (avoiding Google Sheets’ 50,000-character cell limit).
                </p>
              </div>

              {/* Image Uploaders: 1. Brand Logo, 2. Header Featured Graphic, 3. Hero Background */}
              <div className="grid md:grid-cols-3 gap-4 text-xs">
                {/* 1. Site-Wide Brand Logo */}
                <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                  <div className="font-extrabold text-amber-300">1. Site-Wide Brand Logo</div>
                  <p className="opacity-75">
                    Updates the navbar, hero badge, footer, modals, and printable 6-character session code sheets.
                  </p>
                  <div className="py-3 flex items-center justify-center bg-slate-950/50 rounded-xl min-h-[84px]">
                    <CCISDEmblem
                      customLogo={branding.logoDataUrl}
                      logoShape={branding.logoShape}
                      logoLightBg={branding.logoLightBg}
                      size={58}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="flex-1 px-3 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-center cursor-pointer">
                      Upload Logo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleBrandingDriveImageUpload(
                            e.target.files?.[0],
                            'logoDataUrl',
                            'Site-Wide Brand Logo'
                          )
                        }
                      />
                    </label>
                    {branding.logoDataUrl && (
                      <button
                        onClick={() => updateBrandingSetting({ logoDataUrl: '' })}
                        className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 font-bold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={branding.logoLightBg}
                        onChange={(e) =>
                          updateBrandingSetting({ logoLightBg: e.target.checked })
                        }
                      />
                      Light pill backdrop
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateBrandingSetting({
                          logoShape: branding.logoShape === 'circle' ? 'natural' : 'circle'
                        })
                      }
                      className="underline text-indigo-300"
                    >
                      Shape: {branding.logoShape === 'circle' ? 'Circle' : 'Natural'}
                    </button>
                  </div>
                </div>

                {/* 2. Header Featured Image (Defaults to Flattened Inservice Constellation Artwork) */}
                <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                  <div className="font-extrabold text-teal-300">2. Header Featured Image</div>
                  <p className="opacity-90">
                    Defaults to your flattened Keweenaw Constellation Inservice graphic, or upload a custom visual override to Google Drive.
                  </p>
                  <div className="py-2 flex items-center justify-center bg-slate-950/60 rounded-xl min-h-[84px] overflow-hidden">
                    {branding.headerFeatureDataUrl ? (
                      <img
                        src={branding.headerFeatureDataUrl}
                        alt="Header Featured Preview"
                        className="max-h-20 object-contain rounded-lg"
                      />
                    ) : (
                      <div className="flex items-center gap-2.5 px-2">
                        <div className="w-16 h-16 rounded-xl overflow-hidden border border-sky-200/30 shrink-0">
                          <InserviceConstellationArtwork className="w-full h-full" />
                        </div>
                        <span className="text-slate-200 font-semibold">
                          Flattened Inservice Constellation Active
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <label className="flex-1 px-3 py-2 rounded-xl bg-teal-400 text-slate-950 font-extrabold text-center cursor-pointer">
                      Upload Header Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleBrandingDriveImageUpload(
                            e.target.files?.[0],
                            'headerFeatureDataUrl',
                            'Header Featured Image'
                          )
                        }
                      />
                    </label>
                    {branding.headerFeatureDataUrl && (
                      <button
                        onClick={() => updateBrandingSetting({ headerFeatureDataUrl: '' })}
                        className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 font-bold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. Hero Banner Backdrop */}
                <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                  <div className="font-extrabold text-indigo-300">3. Hero Banner Backdrop</div>
                  <p className="opacity-75">
                    Optional full-width background graphic behind the hero title (saved via Google Drive URL).
                  </p>
                  <div className="py-2 flex items-center justify-center bg-slate-950/50 rounded-xl min-h-[84px] overflow-hidden">
                    {branding.heroBannerDataUrl ? (
                      <img
                        src={branding.heroBannerDataUrl}
                        alt="Hero Backdrop Preview"
                        className="max-h-20 object-cover rounded-lg w-full"
                      />
                    ) : (
                      <span className="opacity-50">Aurora Night-Sky Gradient Active</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <label className="flex-1 px-3 py-2 rounded-xl bg-indigo-400 text-slate-950 font-extrabold text-center cursor-pointer">
                      Upload Backdrop
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleBrandingDriveImageUpload(
                            e.target.files?.[0],
                            'heroBannerDataUrl',
                            'Hero Banner Backdrop'
                          )
                        }
                      />
                    </label>
                    {branding.heroBannerDataUrl && (
                      <button
                        onClick={() => updateBrandingSetting({ heroBannerDataUrl: '' })}
                        className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 font-bold"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Event Copy, Colors & Visibility Toggles */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-4 text-xs`}>
                <h2 className="text-base font-extrabold">Conference Titles, Palette & Section Visibility</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold block">Headline Title</label>
                    <input
                      type="text"
                      value={branding.title}
                      onChange={(e) => updateBrandingSetting({ title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold block">Subtitle</label>
                    <input
                      type="text"
                      value={branding.subtitle}
                      onChange={(e) => updateBrandingSetting({ subtitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold block">Event Date Display</label>
                    <input
                      type="text"
                      value={branding.dateDisplay}
                      onChange={(e) => updateBrandingSetting({ dateDisplay: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold block">Venue Location</label>
                    <input
                      type="text"
                      value={branding.venueName}
                      onChange={(e) => updateBrandingSetting({ venueName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="font-bold block">Welcome Description</label>
                    <textarea
                      rows={2}
                      value={branding.heroDescription}
                      onChange={(e) =>
                        updateBrandingSetting({ heroDescription: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                </div>

                {/* Theme Colors & Dark/Light Mode */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                  <div>
                    <label className="font-bold block mb-1">Night Sky Navy</label>
                    <input
                      type="color"
                      value={branding.primaryBg}
                      onChange={(e) => updateBrandingSetting({ primaryBg: e.target.value })}
                      className="w-full h-9 rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Headline Gold</label>
                    <input
                      type="color"
                      value={branding.accentGold}
                      onChange={(e) => updateBrandingSetting({ accentGold: e.target.value })}
                      className="w-full h-9 rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Aurora Teal</label>
                    <input
                      type="color"
                      value={branding.auroraTeal}
                      onChange={(e) => updateBrandingSetting({ auroraTeal: e.target.value })}
                      className="w-full h-9 rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Aurora Violet</label>
                    <input
                      type="color"
                      value={branding.auroraViolet}
                      onChange={(e) => updateBrandingSetting({ auroraViolet: e.target.value })}
                      className="w-full h-9 rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Color Mode</label>
                    <select
                      value={branding.colorMode}
                      onChange={(e) => updateBrandingSetting({ colorMode: e.target.value })}
                      className="w-full h-9 px-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    >
                      <option value="dark">Starry Dark Mode</option>
                      <option value="light">Daylight Light Mode</option>
                    </select>
                  </div>
                </div>

                {/* Public Section Toggles */}
                <div className="flex flex-wrap gap-4 pt-3 border-t border-indigo-400/15">
                  {[
                    ['showAnnouncements', 'Show Announcements'],
                    ['showAgendaPreview', 'Show Public Agenda'],
                    ['showFloorPlanPublic', 'Show Room Locations Directory'],
                    ['showEventGuidePublic', 'Show Public Event Guide']
                  ].map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(branding[key])}
                        onChange={(e) =>
                          updateBrandingSetting({ [key]: e.target.checked })
                        }
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              ADMIN TAB 7: ROOM LOCATIONS (`Rooms`) & EVENT GUIDE (`Event_Guide`)
          ================================================================ */}
          {adminTab === 'rooms-guide' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-black">Room Locations & Attendee Event Guide</h1>

              <div className={`${cardClass} rounded-2xl p-5 space-y-4 text-xs`}>
                <div>
                  <h2 className="text-base font-extrabold">Breakout Room Locations Directory (<code>Rooms</code> Tab)</h2>
                  <p className="opacity-75">
                    Manage room names, building wings/floors, capacities, and accessibility or equipment notes listed for attendees.
                  </p>
                </div>

                {/* Add Room Location */}
                <div className="grid sm:grid-cols-12 gap-2.5 pt-1">
                  <input
                    type="text"
                    placeholder="Room Name (e.g. Room 105)"
                    value={newRoom.name}
                    onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                    className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Wing / Floor (e.g. East Wing • Level 1)"
                    value={newRoom.wing}
                    onChange={(e) => setNewRoom({ ...newRoom, wing: e.target.value })}
                    className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <input
                    type="number"
                    placeholder="Capacity"
                    value={newRoom.capacity}
                    onChange={(e) =>
                      setNewRoom({ ...newRoom, capacity: Number(e.target.value || 40) })
                    }
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Notes (AV, accessibility, laptops...)"
                    value={newRoom.notes}
                    onChange={(e) => setNewRoom({ ...newRoom, notes: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newRoom.name.trim()) {
                        showToast('Please enter a room name.', 'error');
                        return;
                      }
                      const createdRoom = {
                        id: `rm-${Date.now()}`,
                        name: newRoom.name.trim(),
                        wing: newRoom.wing.trim() || 'Level 1',
                        capacity: Number(newRoom.capacity || 40),
                        notes: newRoom.notes.trim()
                      };
                      setFloorRooms((prev) => [...prev, createdRoom]);
                      dispatchSheetMutation('upsertRow', {
                        tab: 'Rooms',
                        keyColumn: 'Room_ID',
                        rowObj: {
                          Room_ID: createdRoom.id,
                          Room_Name: createdRoom.name,
                          Building_Wing_Floor: createdRoom.wing,
                          Capacity: createdRoom.capacity,
                          Accessibility_AV_Notes: createdRoom.notes
                        }
                      });
                      setNewRoom({ name: '', wing: 'Level 1', capacity: 40, notes: '' });
                      showToast('Added room location to Rooms tab.');
                    }}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-teal-400 text-slate-950 font-extrabold"
                  >
                    + Add Room
                  </button>
                </div>

                <RoomLocationsList
                  floorRooms={floorRooms}
                  sessions={sessions}
                  subtleCardClass={subtleCardClass}
                  onDeleteRoom={(roomId) => {
                    setFloorRooms((prev) => prev.filter((r) => r.id !== roomId));
                    dispatchSheetMutation('deleteRow', {
                      tab: 'Rooms',
                      match: { Room_ID: roomId }
                    });
                    showToast('Removed room location from Rooms tab.', 'info');
                  }}
                />
              </div>

              {/* Editable Event Guide */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-3 text-xs`}>
                <h2 className="text-base font-extrabold">Attendee Event Guide Details (<code>Event_Guide</code> Tab)</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold block mb-1">Guest Wi-Fi SSID</label>
                    <input
                      type="text"
                      value={eventGuide.wifiNetwork}
                      onChange={(e) =>
                        updateEventGuideSetting('wifiNetwork', e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Wi-Fi Password</label>
                    <input
                      type="text"
                      value={eventGuide.wifiPassword}
                      onChange={(e) =>
                        updateEventGuideSetting('wifiPassword', e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold block mb-1">Parking & Shuttles</label>
                    <textarea
                      rows={2}
                      value={eventGuide.parkingInfo}
                      onChange={(e) =>
                        updateEventGuideSetting('parkingInfo', e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold block mb-1">Lunch & Hospitality</label>
                    <textarea
                      rows={2}
                      value={eventGuide.lunchInfo}
                      onChange={(e) =>
                        updateEventGuideSetting('lunchInfo', e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-bold block mb-1">SCECH Check-In Instructions</label>
                    <textarea
                      rows={2}
                      value={eventGuide.scechInstructions}
                      onChange={(e) =>
                        updateEventGuideSetting('scechInstructions', e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              ADMIN TAB 8: ANNOUNCEMENTS (`Announcements` TAB)
          ================================================================ */}
          {adminTab === 'announcements' && (
            <div className="space-y-5">
              <h1 className="text-2xl font-black">Announcements & Alert Broadcasts</h1>

              <div className={`${cardClass} rounded-2xl p-5 space-y-3 text-xs`}>
                <h2 className="text-base font-extrabold">Publish Announcement (<code>Announcements</code> Tab)</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Announcement Headline"
                    value={newAnn.title}
                    onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Target Audience (e.g. All Attendees, Room 201)"
                    value={newAnn.audience}
                    onChange={(e) => setNewAnn({ ...newAnn, audience: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <textarea
                    rows={2}
                    placeholder="Message body..."
                    value={newAnn.message}
                    onChange={(e) => setNewAnn({ ...newAnn, message: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newAnn.urgent}
                      onChange={(e) => setNewAnn({ ...newAnn, urgent: e.target.checked })}
                    />
                    Pin to top-of-site Urgent Alert Bar
                  </label>
                  <button
                    onClick={() => {
                      if (!newAnn.title.trim() || !newAnn.message.trim()) return;
                      const createdAnn = {
                        ...newAnn,
                        id: `ann-${Date.now()}`,
                        createdAt: new Date().toISOString()
                      };
                      setAnnouncements((prev) => [createdAnn, ...prev]);
                      dispatchSheetMutation('upsertRow', {
                        tab: 'Announcements',
                        keyColumn: 'Announcement_ID',
                        rowObj: {
                          Announcement_ID: createdAnn.id,
                          Title: createdAnn.title,
                          Message: createdAnn.message,
                          Target_Audience: createdAnn.audience,
                          Is_Urgent_Banner: createdAnn.urgent ? 'TRUE' : 'FALSE',
                          Created_At: createdAnn.createdAt
                        }
                      });
                      setNewAnn({ title: '', message: '', audience: 'All Attendees', urgent: false });
                      showToast('Published announcement to Announcements tab.');
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Broadcast
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {announcements.map((a) => (
                  <div
                    key={a.id}
                    className={`${cardClass} rounded-2xl p-4 flex items-start justify-between gap-4 text-xs`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm">{a.title}</span>
                        {a.urgent && (
                          <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[10px]">
                            URGENT BANNER
                          </span>
                        )}
                      </div>
                      <p className="opacity-85">{a.message}</p>
                    </div>
                    <button
                      onClick={() => {
                        setAnnouncements((prev) => prev.filter((item) => item.id !== a.id));
                        dispatchSheetMutation('deleteRow', {
                          tab: 'Announcements',
                          match: { Announcement_ID: a.id }
                        });
                      }}
                      className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================
              ADMIN TAB 9: LIVE POLLS, Q&A MODERATION & SURVEY FEEDBACK
          ================================================================ */}
          {adminTab === 'engagement' && (
            <div className="space-y-6">
              <h1 className="text-2xl font-black">Live Polls, Session Q&A & Feedback Surveys</h1>

              {/* Create Live Poll (`Live_Polls` Tab) */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-3 text-xs`}>
                <h2 className="text-base font-extrabold">Launch Live Session Poll (<code>Live_Polls</code> Tab)</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    value={newPoll.sessionId}
                    onChange={(e) => setNewPoll({ ...newPoll, sessionId: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  >
                    {sessions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Poll Question"
                    value={newPoll.question}
                    onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Comma-separated choices"
                    value={newPoll.optionsText}
                    onChange={(e) => setNewPoll({ ...newPoll, optionsText: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!newPoll.question.trim()) return;
                    const opts = newPoll.optionsText
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .map((text, idx) => ({ id: `opt-${Date.now()}-${idx}`, text, votes: 0 }));
                    const targetSes = sessions.find((s) => s.id === newPoll.sessionId);
                    const createdPoll = {
                      id: `poll-${Date.now()}`,
                      sessionId: newPoll.sessionId,
                      question: newPoll.question.trim(),
                      options: opts,
                      votedUserEmails: [],
                      createdAt: new Date().toISOString()
                    };
                    setEngagement((prev) => ({
                      ...prev,
                      polls: [...prev.polls, createdPoll]
                    }));
                    dispatchSheetMutation('upsertRow', {
                      tab: 'Live_Polls',
                      keyColumn: 'Poll_ID',
                      rowObj: {
                        Poll_ID: createdPoll.id,
                        Session_ID: createdPoll.sessionId,
                        Session_Title: targetSes?.title || '',
                        Question_Text: createdPoll.question,
                        Options_And_Votes_JSON: JSON.stringify(createdPoll.options),
                        Voted_User_Emails_CSV: '',
                        Created_At: createdPoll.createdAt
                      }
                    });
                    setNewPoll({ ...newPoll, question: '' });
                    showToast('Published live session poll to Live_Polls tab!');
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold"
                >
                  + Publish Poll
                </button>
              </div>

              {/* Attendee Q&A Moderation (`Session_QA` Tab) */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-3 text-xs`}>
                <h2 className="text-base font-extrabold">
                  Attendee Session Questions ({engagement.questions.length})
                </h2>
                {engagement.questions.map((q) => {
                  const ses = sessions.find((s) => s.id === q.sessionId);
                  return (
                    <div key={q.id} className={`${subtleCardClass} rounded-xl p-3.5 space-y-2`}>
                      <div className="flex justify-between">
                        <span className="font-bold text-amber-300">{ses?.title}</span>
                        <span>Asked by {q.authorName} • ▲ {q.upvotes}</span>
                      </div>
                      <div className="font-semibold text-sm">{q.text}</div>
                      {q.answer ? (
                        <div className="text-emerald-300 font-semibold">
                          Official Answer: {q.answer}
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Write presenter/admin reply..."
                            value={answerDrafts[q.id] || ''}
                            onChange={(e) =>
                              setAnswerDrafts({ ...answerDrafts, [q.id]: e.target.value })
                            }
                            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-indigo-400/30 text-white"
                          />
                          <button
                            onClick={() => {
                              const reply = answerDrafts[q.id]?.trim();
                              if (!reply) return;
                              setEngagement((prev) => ({
                                ...prev,
                                questions: prev.questions.map((item) =>
                                  item.id === q.id ? { ...item, answer: reply } : item
                                )
                              }));
                              dispatchSheetMutation('upsertRow', {
                                tab: 'Session_QA',
                                keyColumn: 'Question_ID',
                                rowObj: {
                                  Question_ID: q.id,
                                  Session_ID: q.sessionId,
                                  Session_Title: ses?.title || '',
                                  Author_Name: q.authorName,
                                  Author_Email: q.authorEmail || '',
                                  Question_Text: q.text,
                                  Official_Answer: reply,
                                  Upvotes: q.upvotes,
                                  Created_At: q.createdAt
                                }
                              });
                              showToast('Posted answer to Session_QA tab.');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 font-extrabold"
                          >
                            Reply
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Survey Ratings Summary */}
              <div className={`${cardClass} rounded-2xl p-5 space-y-3 text-xs`}>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold">
                    Post-Session Evaluation Surveys ({engagement.surveys.length})
                  </h2>
                  <button
                    onClick={exportSurveysCsv}
                    className="px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-extrabold"
                  >
                    Export Feedback CSV
                  </button>
                </div>
                {engagement.surveys.map((srv) => {
                  const ses = sessions.find((s) => s.id === srv.sessionId);
                  const usr = users.find((u) => u.id === srv.userId);
                  return (
                    <div key={srv.id} className={`${subtleCardClass} rounded-xl p-3 space-y-1`}>
                      <div className="flex justify-between font-bold">
                        <span>{ses?.title}</span>
                        <span className="text-amber-300">{'★'.repeat(srv.rating)} ({srv.rating}/5)</span>
                      </div>
                      <p className="opacity-85">{srv.comment}</p>
                      <div className="text-[11px] opacity-60">{usr?.name || 'Attendee'}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================================================================
              ADMIN TAB 10: UNIFIED CSV EXPORTS
          ================================================================ */}
          {adminTab === 'exports' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-black">Unified CCISD Data & SCECH CSV Exports</h1>
                <p className="text-xs opacity-75">
                  One-click spreadsheet exports for MOECS/SCECH reporting, district attendance records, and speaker feedback.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                  <h3 className="font-extrabold text-base">1. Full Registrant Roster by School District</h3>
                  <p className="text-xs opacity-75">
                    Includes all {users.length} accounts, constituent school districts, roles, and waitlist status.
                  </p>
                  <button
                    onClick={exportRegistrationsCsv}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" /> Download Registrations CSV
                  </button>
                </div>

                <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                  <h3 className="font-extrabold text-base">2. Verified Per-Session Check-Ins (SCECH)</h3>
                  <p className="text-xs opacity-75">
                    Timestamped log of all {checkins.length} verified check-ins (6-character typed codes & admin overrides) with MOECS PIC numbers.
                  </p>
                  <button
                    onClick={exportCheckinsCsv}
                    className="px-4 py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" /> Download Session Check-Ins CSV
                  </button>
                </div>

                <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                  <h3 className="font-extrabold text-base">3. Session Assignments & Seat RSVPs</h3>
                  <p className="text-xs opacity-75">
                    Complete mapping of all {rsvps.length} attendee room assignments and session waitlists.
                  </p>
                  <button
                    onClick={exportRsvpsCsv}
                    className="px-4 py-2.5 rounded-xl bg-teal-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" /> Download Session RSVPs CSV
                  </button>
                </div>

                <div className={`${cardClass} rounded-2xl p-5 space-y-3`}>
                  <h3 className="font-extrabold text-base">4. Session Feedback & Evaluations</h3>
                  <p className="text-xs opacity-75">
                    Export all {engagement.surveys.length} post-session 5-star ratings and comments.
                  </p>
                  <button
                    onClick={exportSurveysCsv}
                    className="px-4 py-2.5 rounded-xl bg-indigo-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" /> Download Surveys CSV
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// ============================================================================
// SHARED SUBCOMPONENTS: ROOM LOCATIONS DIRECTORY & EVENT GUIDE CARDS
// ============================================================================

function RoomLocationsList({
  floorRooms,
  sessions,
  personalSessionIds,
  subtleCardClass,
  onDeleteRoom
}) {
  if (!floorRooms || floorRooms.length === 0) {
    return (
      <div className="py-6 text-center text-xs opacity-70">
        No breakout room locations listed yet.
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 gap-3 text-xs">
      {floorRooms.map((rm) => {
        const roomSessions = sessions.filter(
          (s) =>
            s.room.toLowerCase() === rm.name.toLowerCase() ||
            s.room.toLowerCase().includes(rm.name.split('(')[0].trim().toLowerCase())
        );
        const mySessionsInRoom = personalSessionIds
          ? roomSessions.filter((s) => personalSessionIds.has(s.id))
          : [];

        return (
          <div
            key={rm.id}
            className={`${subtleCardClass} rounded-2xl p-4 flex flex-col justify-between gap-2.5 ${
              mySessionsInRoom.length > 0 ? 'ring-2 ring-emerald-400/70' : ''
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="font-extrabold text-sm flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 shrink-0 text-teal-400" />
                  <span>{rm.name}</span>
                </div>
                {onDeleteRoom && (
                  <button
                    type="button"
                    onClick={() => onDeleteRoom(rm.id)}
                    aria-label={`Remove ${rm.name}`}
                    className="p-1 rounded-lg text-rose-300 hover:bg-rose-500/20 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {mySessionsInRoom.length > 0 && (
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-200 text-[11px] font-extrabold">
                  ★ On Your Schedule ({mySessionsInRoom.map((s) => s.timeSlot.split('-')[0].trim()).join(', ')})
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold opacity-85">
                <span>{rm.wing}</span>
                <span>•</span>
                <span>Capacity: {rm.capacity}</span>
              </div>

              {rm.notes && <p className="opacity-85 leading-relaxed">{rm.notes}</p>}
            </div>

            {roomSessions.length > 0 && (
              <div className="pt-2 border-t border-sky-300/15 space-y-1">
                <div className="font-extrabold text-[11px] uppercase tracking-wider opacity-75">
                  Sessions in this room:
                </div>
                {roomSessions.map((s) => {
                  const isMine = personalSessionIds?.has(s.id);
                  return (
                    <div
                      key={s.id}
                      className={`font-semibold leading-snug ${isMine ? 'text-emerald-300 font-extrabold' : ''}`}
                    >
                      {isMine ? '★ ' : '• '}
                      {s.timeSlot}: {s.title}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function EventGuideCards({ eventGuide, subtleCardClass }) {
  return (
    <div className="space-y-3 text-xs">
      <div className={`${subtleCardClass} rounded-2xl p-3.5 space-y-1`}>
        <div className="font-extrabold flex items-center gap-1.5 text-teal-400">
          <Wifi className="w-4 h-4" /> Guest Wi-Fi Access
        </div>
        <div>
          Network: <strong>{eventGuide.wifiNetwork}</strong> • Password:{' '}
          <code className="px-1.5 py-0.5 rounded bg-slate-950/50 font-mono">
            {eventGuide.wifiPassword}
          </code>
        </div>
      </div>

      <div className={`${subtleCardClass} rounded-2xl p-3.5 space-y-1`}>
        <div className="font-extrabold text-amber-400">6-Character Session Code & SCECH Credits</div>
        <p className="opacity-85 leading-relaxed">{eventGuide.scechInstructions}</p>
      </div>

      <div className={`${subtleCardClass} rounded-2xl p-3.5 space-y-1`}>
        <div className="font-extrabold">Lunch & Refreshments</div>
        <p className="opacity-85 leading-relaxed">{eventGuide.lunchInfo}</p>
      </div>

      <div className={`${subtleCardClass} rounded-2xl p-3.5 space-y-1`}>
        <div className="font-extrabold">Parking & Help Desk</div>
        <p className="opacity-85 leading-relaxed">{eventGuide.parkingInfo}</p>
        <p className="opacity-75 pt-1">{eventGuide.helpDeskContact}</p>
      </div>
    </div>
  );
}

// ============================================================================
// MODALS: GOOGLE ACCOUNT SIGN-IN, FIRST-TIME PROFILE ONBOARDING & SESSIONS
// ============================================================================

function GoogleAuthModal({
  mode,
  branding,
  auth,
  users,
  currentGoogleEmail,
  onAuthenticated,
  onClose
}) {
  const isAdminMode = mode === 'admin';
  const [showCustomAccountForm, setShowCustomAccountForm] = useState(false);
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [oauthNotice, setOauthNotice] = useState('');
  const [isPopupLoading, setIsPopupLoading] = useState(false);

  const displayedAccounts = useMemo(() => {
    if (isAdminMode) {
      return users.filter((u) => u.role === 'admin');
    }
    return users;
  }, [users, isAdminMode]);

  const handleRealGooglePopup = async () => {
    if (!auth) {
      setOauthNotice(
        'Choose one of your Google Workspace accounts below or select "Use another Google Account".'
      );
      setShowCustomAccountForm(true);
      return;
    }

    setIsPopupLoading(true);
    setOauthNotice('');
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, provider);
      if (result?.user?.email) {
        onAuthenticated(
          {
            uid: result.user.uid,
            email: result.user.email,
            displayName: result.user.displayName || '',
            photoURL: result.user.photoURL || ''
          },
          mode
        );
      }
    } catch (err) {
      // In sandboxed preview iframes, external OAuth popups throw unauthorized-domain / operation-not-allowed
      setOauthNotice(
        'External Google OAuth popup is restricted in this preview sandbox — select a Google account below or enter any Google / Google Workspace email to sign in.'
      );
      setShowCustomAccountForm(true);
    } finally {
      setIsPopupLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-signin-heading"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 my-8">
        {/* Google OAuth Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600">
              <GoogleLogoSVG className="w-4 h-4" />
              <span>Sign in with Google</span>
            </div>
            <h3 id="google-signin-heading" className="text-xl font-black text-slate-950">
              {isAdminMode ? 'Choose an Admin Google Account' : 'Choose a Google Account'}
            </h3>
            <p className="text-xs text-slate-600">
              to continue to <strong>{branding.title}</strong> ({branding.subtitle})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Google Sign-In dialog"
            className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Google OAuth Popup Trigger */}
        <button
          type="button"
          onClick={handleRealGooglePopup}
          disabled={isPopupLoading}
          className="w-full py-3 px-4 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white font-extrabold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2.5"
        >
          <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
            <GoogleLogoSVG className="w-4 h-4" />
          </span>
          <span>
            {isPopupLoading ? 'Opening Google Sign-In...' : 'Continue with Google OAuth Popup'}
          </span>
        </button>

        {oauthNotice && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-medium leading-relaxed">
            {oauthNotice}
          </div>
        )}

        {/* Google Workspace Account Chooser */}
        <div className="space-y-2">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
            {isAdminMode
              ? 'Authorized CCISD Admin Google Accounts'
              : 'Google Workspace & Educator Accounts'}
          </div>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
            {displayedAccounts.map((acc) => {
              const isCurrent =
                currentGoogleEmail &&
                acc.email.toLowerCase() === currentGoogleEmail.toLowerCase();
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() =>
                    onAuthenticated(
                      {
                        uid: acc.googleUid || `google-${acc.id}`,
                        email: acc.email,
                        displayName: acc.name,
                        photoURL: acc.photoURL || ''
                      },
                      mode
                    )
                  }
                  className="w-full px-3.5 py-3 bg-white hover:bg-slate-50 transition flex items-center gap-3 text-left"
                >
                  <GoogleUserAvatar user={acc} size={38} showGoogleBadge={false} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-extrabold text-slate-950 truncate flex items-center gap-1.5">
                      <span>{acc.name}</span>
                      {acc.role === 'admin' && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black">
                          ADMIN
                        </span>
                      )}
                      {isCurrent && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-black">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 truncate">{acc.email}</div>
                    <div className="text-[11px] text-slate-500 truncate">{acc.district}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })}

            {/* Use Another Google Account */}
            <button
              type="button"
              onClick={() => setShowCustomAccountForm((prev) => !prev)}
              className="w-full px-3.5 py-3 bg-slate-50 hover:bg-slate-100 transition flex items-center gap-3 text-left text-xs font-extrabold text-slate-800"
            >
              <div className="w-9 h-9 rounded-full bg-white border border-slate-300 flex items-center justify-center shrink-0">
                <UserPlus className="w-4 h-4 text-slate-700" />
              </div>
              <span>Use another Google Account (@gmail.com or school district)</span>
            </button>
          </div>
        </div>

        {/* Custom Google Account Sign-In / New User Entry */}
        {showCustomAccountForm && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!customEmail.trim()) return;
              onAuthenticated(
                {
                  uid: `google-${Date.now()}`,
                  email: customEmail.trim().toLowerCase(),
                  displayName: customName.trim(),
                  photoURL: ''
                },
                mode
              );
            }}
            className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs"
          >
            <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <GoogleLogoSVG className="w-3.5 h-3.5" /> Enter Google or Google Workspace Account
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">Google Email Address *</label>
              <input
                type="email"
                required
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="educator@gmail.com or name@district.k12.mi.us"
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-950"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 block">
                Google Display Name (For new registrations)
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Jane Virtanen"
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-950"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow"
            >
              Continue with This Google Account
            </button>
          </form>
        )}

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Your conference schedule, room locations, and SCECH session check-ins are private to your Google Account.
        </p>
      </div>
    </div>
  );
}

function GoogleOnboardingModal({
  googleProfile,
  branding,
  formFields,
  confirmedCount,
  onComplete,
  onCancel
}) {
  const [name, setName] = useState(googleProfile.displayName || '');
  const [district, setDistrict] = useState(CCISD_DISTRICTS[0]);
  const [customResponses, setCustomResponses] = useState({});

  const isWaitlistActive = confirmedCount >= Number(branding.overallCapacity || 400);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-indigo-400/30 text-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl my-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GoogleUserAvatar
              user={{
                name: name || googleProfile.displayName,
                email: googleProfile.email,
                photoURL: googleProfile.photoURL
              }}
              size={44}
              showGoogleBadge={true}
            />
            <div>
              <h3 className="text-lg font-black">Complete Your CCISD Profile</h3>
              <p className="text-xs text-emerald-300 font-semibold">
                Authenticated via Google: {googleProfile.email}
              </p>
            </div>
          </div>
          <button onClick={onCancel} className="p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isWaitlistActive && (
          <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-semibold">
            Note: Conference capacity ({branding.overallCapacity}) has been reached. Completing your profile places your Google Account on the official CCISD Waitlist.
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onComplete({ name, district, customResponses });
          }}
          className="space-y-3.5 text-xs"
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold block">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Virtanen"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold block">Verified Google Account</label>
              <div className="w-full px-3 py-2.5 rounded-xl bg-slate-950/60 border border-emerald-400/30 text-emerald-200 font-semibold truncate flex items-center gap-1.5">
                <GoogleLogoSVG className="w-3.5 h-3.5" />
                <span className="truncate">{googleProfile.email}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-amber-300 block">School District *</label>
            <select
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
            >
              {CCISD_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {formFields.map((field) => {
            if (field.conditionalOnField) {
              const parentVal = customResponses[field.conditionalOnField] || '';
              if (parentVal !== field.conditionalValue) {
                return null;
              }
            }
            return (
              <div key={field.id} className="space-y-1">
                <label className="font-bold block">
                  {field.label} {field.required && '*'}
                </label>
                {field.type === 'select' ? (
                  <select
                    required={field.required}
                    value={customResponses[field.id] || ''}
                    onChange={(e) =>
                      setCustomResponses({ ...customResponses, [field.id]: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  >
                    <option value="">Select an option...</option>
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required={field.required}
                    value={customResponses[field.id] || ''}
                    onChange={(e) =>
                      setCustomResponses({ ...customResponses, [field.id]: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
                  />
                )}
              </div>
            );
          })}

          <button
            type="submit"
            style={{ backgroundColor: branding.accentGold, color: '#0f172a' }}
            className="w-full py-3 rounded-xl font-black text-sm shadow-lg"
          >
            Save Profile & Open My Personalized Portal
          </button>
        </form>
      </div>
    </div>
  );
}

function RegistrationConfirmationModal({ user, branding, onGoToPortal, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-emerald-400/40 text-white rounded-3xl max-w-md w-full p-6 space-y-4 text-center shadow-2xl">
        <div className="flex justify-center">
          <GoogleUserAvatar user={user} size={60} showGoogleBadge={true} />
        </div>
        <h3 className="text-xl font-black">
          {user.status === 'confirmed' ? 'Google Profile Linked!' : 'Added to Conference Waitlist'}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          Welcome, <strong>{user.name}</strong> ({user.district}). Your personal conference schedule and session check-ins are now saved uniquely to your Google Account (<strong>{user.email}</strong>).
        </p>
        <div className="flex gap-2 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-slate-800 text-xs font-bold"
          >
            Close
          </button>
          <button
            onClick={onGoToPortal}
            style={{ backgroundColor: branding.accentGold, color: '#0f172a' }}
            className="flex-1 py-2.5 rounded-xl text-xs font-extrabold"
          >
            Build My Schedule →
          </button>
        </div>
      </div>
    </div>
  );
}

function SessionDetailModal({
  session,
  currentUser,
  activePortal,
  rsvps,
  checkins,
  engagement,
  setEngagement,
  dispatchSheetMutation,
  onToggleRsvp,
  onTypedCodeCheckIn,
  onOpenRoomCodeSheet,
  onClose,
  showToast
}) {
  const [tab, setTab] = useState('details'); // 'details' | 'qa' | 'poll' | 'survey'
  const [modalCodeInput, setModalCodeInput] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [rating, setRating] = useState(5);
  const [surveyComment, setSurveyComment] = useState('');

  const userRsvp = rsvps.find(
    (r) => recordBelongsToUser(r, currentUser) && r.sessionId === session.id
  );
  const userCheckedIn = checkins.some(
    (c) => recordBelongsToUser(c, currentUser) && c.sessionId === session.id
  );
  const sessionQuestions = engagement.questions.filter((q) => q.sessionId === session.id);
  const sessionPolls = engagement.polls.filter((p) => p.sessionId === session.id);
  const sessionSurveys = engagement.surveys.filter((s) => s.sessionId === session.id);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-indigo-400/30 text-white rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="px-2.5 py-0.5 rounded-lg bg-teal-500/20 text-teal-300 text-xs font-bold">
              {session.track}
            </span>
            <h3 className="text-xl font-black mt-1.5">{session.title}</h3>
            <div className="text-xs text-slate-300 mt-0.5">
              {session.timeSlot} • {session.room}
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-indigo-400/20 pb-3 text-xs">
          {[
            ['details', 'Overview & Check-In'],
            ['qa', `Live Q&A (${sessionQuestions.length})`],
            ['poll', `Live Polls (${sessionPolls.length})`],
            ['survey', `Feedback Survey (${sessionSurveys.length})`]
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-xl font-bold ${
                tab === id ? 'bg-amber-400 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'details' && (
          <div className="space-y-4 text-xs sm:text-sm">
            <p className="text-slate-200 leading-relaxed">{session.description}</p>
            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-indigo-400/20 space-y-1 text-xs">
              <div className="font-extrabold text-amber-300">Presenter: {session.speaker}</div>
              {session.speakerBio && <div className="text-slate-300">{session.speakerBio}</div>}
              {session.resourcesUrl && (
                <a
                  href={session.resourcesUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-teal-300 underline font-bold pt-1"
                >
                  Open Session Slides & Handouts ↗
                </a>
              )}
            </div>

            <div className="pt-3 border-t border-indigo-400/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onToggleRsvp(session.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-extrabold ${
                    userRsvp
                      ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                      : 'bg-emerald-400 text-slate-950'
                  }`}
                >
                  {userRsvp ? 'Remove from My Schedule' : '+ RSVP to My Schedule'}
                </button>

                {!userCheckedIn ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      maxLength={8}
                      value={modalCodeInput}
                      onChange={(e) => setModalCodeInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const ok = onTypedCodeCheckIn(session.id, modalCodeInput);
                          if (ok) setModalCodeInput('');
                        }
                      }}
                      placeholder="6-char code"
                      className="w-28 px-3 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 font-mono uppercase text-xs text-white"
                    />
                    <button
                      onClick={() => {
                        const ok = onTypedCodeCheckIn(session.id, modalCodeInput);
                        if (ok) setModalCodeInput('');
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Verify Code
                    </button>
                  </div>
                ) : (
                  <span className="px-3 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Checked In
                  </span>
                )}
              </div>

              {activePortal === 'admin' && (
                <button
                  onClick={() => onOpenRoomCodeSheet(session)}
                  className="px-3.5 py-2 rounded-xl border border-amber-400/50 text-amber-300 text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Session Code Sheet ({session.code})
                </button>
              )}
            </div>
          </div>
        )}

        {tab === 'qa' && (
          <div className="space-y-4 text-xs">
            <div className="flex gap-2">
              <input
                type="text"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Ask a question for the presenter..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
              />
              <button
                onClick={() => {
                  if (!questionText.trim()) return;
                  const createdQ = {
                    id: `q-${Date.now()}`,
                    sessionId: session.id,
                    authorName: currentUser?.name || 'Attendee',
                    authorEmail: currentUser?.email || '',
                    text: questionText.trim(),
                    answer: '',
                    upvotes: 1,
                    createdAt: new Date().toISOString()
                  };
                  setEngagement((prev) => ({
                    ...prev,
                    questions: [createdQ, ...prev.questions]
                  }));
                  dispatchSheetMutation('upsertRow', {
                    tab: 'Session_QA',
                    keyColumn: 'Question_ID',
                    rowObj: {
                      Question_ID: createdQ.id,
                      Session_ID: session.id,
                      Session_Title: session.title,
                      Author_Name: createdQ.authorName,
                      Author_Email: createdQ.authorEmail,
                      Question_Text: createdQ.text,
                      Official_Answer: '',
                      Upvotes: 1,
                      Created_At: createdQ.createdAt
                    }
                  });
                  setQuestionText('');
                  showToast('Question submitted to Session_QA tab!');
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold"
              >
                Submit
              </button>
            </div>

            <div className="space-y-2.5">
              {sessionQuestions.map((q) => (
                <div
                  key={q.id}
                  className="p-3.5 rounded-xl bg-slate-950/60 border border-indigo-400/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-300">{q.authorName}</span>
                    <button
                      onClick={() => {
                        setEngagement((prev) => ({
                          ...prev,
                          questions: prev.questions.map((item) =>
                            item.id === q.id ? { ...item, upvotes: item.upvotes + 1 } : item
                          )
                        }));
                        dispatchSheetMutation('upvoteQuestion', { questionId: q.id });
                      }}
                      className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold"
                    >
                      ▲ {q.upvotes}
                    </button>
                  </div>
                  <div className="font-semibold text-sm">{q.text}</div>
                  {q.answer && (
                    <div className="text-emerald-300 font-semibold pt-1">
                      Presenter Reply: {q.answer}
                    </div>
                  )}
                </div>
              ))}
              {sessionQuestions.length === 0 && (
                <div className="py-6 text-center opacity-60">No questions posted yet.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'poll' && (
          <div className="space-y-4 text-xs">
            {sessionPolls.length === 0 ? (
              <div className="py-6 text-center opacity-60">No live polls active for this session.</div>
            ) : (
              sessionPolls.map((poll) => {
                const totalVotes = poll.options.reduce((acc, o) => acc + o.votes, 0);
                return (
                  <div
                    key={poll.id}
                    className="p-4 rounded-2xl bg-slate-950/60 border border-indigo-400/20 space-y-3"
                  >
                    <div className="font-extrabold text-sm">{poll.question}</div>
                    <div className="space-y-2">
                      {poll.options.map((opt) => {
                        const pct = totalVotes ? Math.round((opt.votes / totalVotes) * 100) : 0;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => {
                              setEngagement((prev) => ({
                                ...prev,
                                polls: prev.polls.map((p) =>
                                  p.id === poll.id
                                    ? {
                                        ...p,
                                        options: p.options.map((o) =>
                                          o.id === opt.id ? { ...o, votes: o.votes + 1 } : o
                                        )
                                      }
                                    : p
                                )
                              }));
                              dispatchSheetMutation('votePoll', {
                                pollId: poll.id,
                                optionId: opt.id,
                                voterEmail: currentUser?.email || ''
                              });
                              showToast('Poll vote recorded in Live_Polls tab!');
                            }}
                            className="w-full p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-indigo-400/20 text-left space-y-1"
                          >
                            <div className="flex justify-between font-bold">
                              <span>{opt.text}</span>
                              <span>
                                {pct}% ({opt.votes})
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <div
                                style={{ width: `${pct}%` }}
                                className="h-full bg-amber-400"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'survey' && (
          <div className="space-y-4 text-xs">
            <div className="space-y-2">
              <label className="font-bold block">Rate This Session (1–5 Stars)</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    className={`px-3 py-2 rounded-xl font-black text-sm ${
                      rating >= num
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    ★ {num}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={3}
              value={surveyComment}
              onChange={(e) => setSurveyComment(e.target.value)}
              placeholder="Share key takeaways or suggestions for CCISD..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-indigo-400/30 text-white"
            />
            <button
              onClick={() => {
                const createdSrv = {
                  id: `srv-${Date.now()}`,
                  sessionId: session.id,
                  userId: currentUser?.id || 'guest',
                  googleEmail: currentUser?.email || '',
                  attendeeName: currentUser?.name || 'Attendee',
                  rating,
                  comment: surveyComment.trim(),
                  createdAt: new Date().toISOString()
                };
                setEngagement((prev) => ({
                  ...prev,
                  surveys: [createdSrv, ...prev.surveys]
                }));
                dispatchSheetMutation('upsertRow', {
                  tab: 'Feedback_Surveys',
                  keyColumn: 'Survey_ID',
                  rowObj: {
                    Survey_ID: createdSrv.id,
                    Session_ID: session.id,
                    Session_Title: session.title,
                    User_ID: createdSrv.userId,
                    Google_Email: createdSrv.googleEmail,
                    Attendee_Name: createdSrv.attendeeName,
                    Star_Rating: createdSrv.rating,
                    Feedback_Comment: createdSrv.comment,
                    Submitted_At: createdSrv.createdAt
                  }
                });
                setSurveyComment('');
                showToast('Thank you! Evaluation saved to Feedback_Surveys tab.');
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-extrabold"
            >
              Submit Session Feedback
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function RoomCodeSheetModal({ session, branding, onClose }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="code-sheet-title"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white text-slate-950 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border-4 border-slate-900 my-8">
        <div className="flex items-center justify-between print:hidden">
          <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-slate-900 text-amber-300">
            Printable / Projectable Room Sign
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <Printer className="w-4 h-4" /> Print Poster
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close session code sheet"
              className="p-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="border-2 border-slate-900 rounded-2xl p-6 text-center space-y-5 bg-slate-50">
          <div className="flex items-center justify-center gap-3">
            <CCISDEmblem
              customLogo={branding.logoDataUrl}
              logoShape={branding.logoShape}
              logoLightBg={true}
              size={54}
            />
            <div className="text-left">
              <div className="text-xs font-black uppercase tracking-wider text-slate-700">
                {branding.subtitle} • {branding.dateDisplay}
              </div>
              <div id="code-sheet-title" className="text-base sm:text-lg font-black text-slate-950">
                {branding.title}
              </div>
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-300">
            <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-900">
              {session.track} • {session.timeSlot} • {session.room}
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-950 leading-snug">
              {session.title}
            </h3>
            <div className="text-sm font-bold text-slate-700">{session.speaker}</div>
          </div>

          <div className="py-5 px-4 rounded-2xl bg-[#0a142f] text-white border-2 border-slate-950 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-widest text-teal-200">
              Type This 6-Character Session Code in Your Attendee Portal
            </div>
            <div className="text-4xl sm:text-5xl font-mono font-black tracking-[0.28em] text-amber-300 pl-3">
              {session.code}
            </div>
          </div>

          <p className="text-xs sm:text-sm font-semibold text-slate-800">
            Open the bottom <strong>Check-In</strong> menu on your phone, select{' '}
            <strong>{session.room}</strong>, and enter the 6-character code above to log your attendance.
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PERSISTENT MOBILE & QUICK-ACCESS BOTTOM NAVIGATION BAR
// ============================================================================

function MobileQuickMenu({
  activePortal,
  attendeeTab,
  branding,
  currentAttendee,
  savedCount,
  onNavigate
}) {
  // Hide floating dock on wide desktop screens only when working inside the Admin Console
  const hideOnDesktopAdmin = activePortal === 'admin' ? 'lg:hidden' : '';

  const isHomeActive = activePortal === 'public';
  const isScheduleActive = activePortal === 'attendee' && attendeeTab === 'agenda';
  const isCheckinActive = activePortal === 'attendee' && attendeeTab === 'code-checkin';
  const isMyPlanActive = activePortal === 'attendee' && attendeeTab === 'my-schedule';
  const isGuideActive = activePortal === 'attendee' && attendeeTab === 'guide';

  return (
    <nav
      aria-label="Quick Mobile Conference Navigation"
      className={`fixed bottom-0 inset-x-0 z-40 lg:bottom-4 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:w-full lg:max-w-lg print:hidden ${hideOnDesktopAdmin}`}
    >
      <div className="bg-[#070e22]/98 backdrop-blur-xl border-t-2 lg:border-2 border-sky-200/35 lg:rounded-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.65)] px-2 pt-1.5 pb-2.5 sm:pb-2">
        <div className="grid grid-cols-5 items-end gap-1 max-w-md mx-auto">
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-current={isHomeActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              isHomeActive
                ? 'text-amber-300 bg-white/15 font-black'
                : 'text-slate-100 hover:text-white font-bold'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] sm:text-xs leading-tight">Home</span>
          </button>

          {/* 2. Schedule */}
          <button
            type="button"
            onClick={() => onNavigate('schedule')}
            aria-current={isScheduleActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              isScheduleActive
                ? 'text-emerald-200 bg-emerald-500/25 font-black'
                : 'text-slate-100 hover:text-white font-bold'
            }`}
          >
            <Calendar className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] sm:text-xs leading-tight">Schedule</span>
          </button>

          {/* 3. Center Raised Action: Check-In (Type 6-Char Code) */}
          <button
            type="button"
            onClick={() => onNavigate('checkin')}
            aria-current={isCheckinActive ? 'page' : undefined}
            aria-label="Session Check-In: Type 6-character code"
            className="flex flex-col items-center justify-center -mt-5 group focus-visible:outline-none"
          >
            <div
              style={{
                backgroundColor: isCheckinActive ? '#6ee7b7' : branding.accentGold,
                color: '#090f1f'
              }}
              className={`w-12 h-12 sm:w-13 sm:h-13 rounded-2xl shadow-xl border-2 border-slate-950 flex items-center justify-center transition transform group-active:scale-95 group-focus-visible:ring-4 group-focus-visible:ring-white ${
                isCheckinActive ? 'ring-4 ring-emerald-300/50' : 'ring-4 ring-amber-300/40'
              }`}
            >
              <KeyRound className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span
              className={`text-[11px] sm:text-xs mt-1 leading-tight font-black ${
                isCheckinActive ? 'text-emerald-200' : 'text-amber-300'
              }`}
            >
              Check-In
            </span>
          </button>

          {/* 4. My Plan (Personal Saved Sessions) */}
          <button
            type="button"
            onClick={() => onNavigate('my-schedule')}
            aria-current={isMyPlanActive ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              isMyPlanActive
                ? 'text-emerald-200 bg-emerald-500/25 font-black'
                : 'text-slate-100 hover:text-white font-bold'
            }`}
          >
            <div className="relative">
              <Star className="w-5 h-5 mb-0.5" />
              {currentAttendee && savedCount > 0 && (
                <span className="absolute -top-1 -right-2.5 min-w-[17px] h-4 px-1 rounded-full bg-emerald-300 text-slate-950 text-[10px] font-black flex items-center justify-center">
                  {savedCount}
                </span>
              )}
            </div>
            <span className="text-[11px] sm:text-xs leading-tight">My Plan</span>
          </button>

          {/* 5. Event Guide & Room Locations */}
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            aria-current={isGuideActive ? 'page' : undefined}
            className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              isGuideActive
                ? 'text-teal-200 bg-teal-500/25 font-black'
                : 'text-slate-100 hover:text-white font-bold'
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" />
            <span className="text-[11px] sm:text-xs leading-tight">Guide</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

// ============================================================================
// UTILITY HELPERS (6-CHAR CODE GENERATOR & CSV EXPORT)
// ============================================================================

function generateSixCharCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i += 1) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function compressImageFile(file, maxDimension, onDone) {
  const reader = new FileReader();
  reader.onload = (event) => {
    const rawUrl = event.target?.result;
    if (typeof rawUrl !== 'string') return;
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onDone(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      onDone(canvas.toDataURL(outputType, 0.86));
    };
    img.onerror = () => onDone(rawUrl);
    img.src = rawUrl;
  };
  reader.readAsDataURL(file);
}

function downloadCsvFile(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
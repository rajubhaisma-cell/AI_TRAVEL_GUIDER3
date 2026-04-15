import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export interface Language {
  code: string;
  label: string;
  native: string;
}

const TRANSLATIONS: Record<string, Record<string, Record<string, string>>> = {
  en: {
    ACCOUNT: {
      TITLE: 'Account',
      SETTINGS_CARD: 'Account Settings',
      SETTINGS: 'Settings',
      NOTIFICATIONS: 'Notifications',
      PRIVACY: 'Privacy & Security',
      LANGUAGE: 'Language',
      HELP_CARD: 'Support',
      HELP: 'Help & Support',
      LOGOUT: 'Logout',
      VERSION: 'AI Travel Planner v1.0.0'
    },
    COMMON: {
      CANCEL: 'Cancel',
      OK: 'OK',
      LOGOUT_CONFIRM: 'Are you sure you want to logout?',
      LOGGING_OUT: 'Logging out...'
    }
  },
  ta: {
    ACCOUNT: {
      TITLE: 'கணக்கு',
      SETTINGS_CARD: 'கணக்கு அமைப்புகள்',
      SETTINGS: 'அமைப்புகள்',
      NOTIFICATIONS: 'அறிவிப்புகள்',
      PRIVACY: 'தனியுரிமை & பாதுகாப்பு',
      LANGUAGE: 'மொழி',
      HELP_CARD: 'ஆதரவு',
      HELP: 'உதவி & ஆதரவு',
      LOGOUT: 'வெளியேறு',
      VERSION: 'AI பயண திட்டமிடல் v1.0.0'
    },
    COMMON: {
      CANCEL: 'ரத்து செய்',
      OK: 'சரி',
      LOGOUT_CONFIRM: 'நீங்கள் வெளியேற விரும்புகிறீர்களா?',
      LOGGING_OUT: 'வெளியேறுகிறது...'
    }
  },
  hi: {
    ACCOUNT: {
      TITLE: 'खाता',
      SETTINGS_CARD: 'खाता सेटिंग्स',
      SETTINGS: 'सेटिंग्स',
      NOTIFICATIONS: 'सूचनाएं',
      PRIVACY: 'गोपनीयता और सुरक्षा',
      LANGUAGE: 'भाषा',
      HELP_CARD: 'सहायता',
      HELP: 'सहायता और समर्थन',
      LOGOUT: 'लॉग आउट',
      VERSION: 'AI ट्रैवल प्लानर v1.0.0'
    },
    COMMON: {
      CANCEL: 'रद्द करें',
      OK: 'ठीक है',
      LOGOUT_CONFIRM: 'क्या आप लॉग आउट करना चाहते हैं?',
      LOGGING_OUT: 'लॉग आउट हो रहा है...'
    }
  },
  fr: {
    ACCOUNT: {
      TITLE: 'Compte',
      SETTINGS_CARD: 'Paramètres du compte',
      SETTINGS: 'Paramètres',
      NOTIFICATIONS: 'Notifications',
      PRIVACY: 'Confidentialité et sécurité',
      LANGUAGE: 'Langue',
      HELP_CARD: 'Assistance',
      HELP: 'Aide et support',
      LOGOUT: 'Se déconnecter',
      VERSION: 'AI Travel Planner v1.0.0'
    },
    COMMON: {
      CANCEL: 'Annuler',
      OK: 'OK',
      LOGOUT_CONFIRM: 'Êtes-vous sûr de vouloir vous déconnecter?',
      LOGGING_OUT: 'Déconnexion...'
    }
  },
  es: {
    ACCOUNT: {
      TITLE: 'Cuenta',
      SETTINGS_CARD: 'Configuración de cuenta',
      SETTINGS: 'Configuración',
      NOTIFICATIONS: 'Notificaciones',
      PRIVACY: 'Privacidad y seguridad',
      LANGUAGE: 'Idioma',
      HELP_CARD: 'Soporte',
      HELP: 'Ayuda y soporte',
      LOGOUT: 'Cerrar sesión',
      VERSION: 'AI Travel Planner v1.0.0'
    },
    COMMON: {
      CANCEL: 'Cancelar',
      OK: 'OK',
      LOGOUT_CONFIRM: '¿Estás seguro de que quieres cerrar sesión?',
      LOGGING_OUT: 'Cerrando sesión...'
    }
  },
  ar: {
    ACCOUNT: {
      TITLE: 'الحساب',
      SETTINGS_CARD: 'إعدادات الحساب',
      SETTINGS: 'الإعدادات',
      NOTIFICATIONS: 'الإشعارات',
      PRIVACY: 'الخصوصية والأمان',
      LANGUAGE: 'اللغة',
      HELP_CARD: 'الدعم',
      HELP: 'المساعدة والدعم',
      LOGOUT: 'تسجيل خروج',
      VERSION: 'AI Travel Planner v1.0.0'
    },
    COMMON: {
      CANCEL: 'إلغاء',
      OK: 'موافق',
      LOGOUT_CONFIRM: 'هل أنت متأكد أنك تريد تسجيل الخروج؟',
      LOGGING_OUT: 'جارٍ تسجيل الخروج...'
    }
  },
  zh: {
    ACCOUNT: {
      TITLE: '账户',
      SETTINGS_CARD: '账户设置',
      SETTINGS: '设置',
      NOTIFICATIONS: '通知',
      PRIVACY: '隐私与安全',
      LANGUAGE: '语言',
      HELP_CARD: '支持',
      HELP: '帮助与支持',
      LOGOUT: '登出',
      VERSION: 'AI Travel Planner v1.0.0'
    },
    COMMON: {
      CANCEL: '取消',
      OK: '确定',
      LOGOUT_CONFIRM: '您确定要退出登录吗？',
      LOGGING_OUT: '正在退出...'
    }
  }
};

@Injectable({ providedIn: 'root' })
export class LanguageService {

  readonly supported: Language[] = [
    { code: 'en', label: 'English', native: 'English'  },
    { code: 'ta', label: 'Tamil',   native: 'தமிழ்'    },
    { code: 'hi', label: 'Hindi',   native: 'हिंदी'    },
    { code: 'fr', label: 'French',  native: 'Français'  },
    { code: 'es', label: 'Spanish', native: 'Español'   },
    { code: 'ar', label: 'Arabic',  native: 'العربية'   },
    { code: 'zh', label: 'Chinese', native: '中文'      },
  ];

  private readonly STORAGE_KEY = 'app_language';
  
  // Signal so UI auto-updates when language changes
  currentLang = signal<string>('en');

  async init() {
    const { value } = await Preferences.get({ key: this.STORAGE_KEY });
    const lang = value ?? 'en';
    this.currentLang.set(lang);
  }

  async setLanguage(code: string) {
    this.currentLang.set(code);
    await Preferences.set({ key: this.STORAGE_KEY, value: code });
  }

  // Translate a key like 'ACCOUNT.TITLE'
  t(key: string): string {
    const [section, item] = key.split('.');
    return TRANSLATIONS[this.currentLang()]?.[section]?.[item] ?? key;
  }

  getCurrentLanguage(): Language {
    return this.supported.find(l => l.code === this.currentLang()) ?? this.supported[0];
  }
}
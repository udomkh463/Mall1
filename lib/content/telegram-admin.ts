import type { ContentDefinition } from './types';

const copy: Record<string, string> = {
  'telegramAdmin.title': 'ការចូលតាម Telegram',
  'telegramAdmin.description': 'ភ្ជាប់ Bot របស់ហាង ដើម្បីឱ្យភ្ញៀវចូល និងបង្កើតគណនីហាងតាម Telegram។',
  'telegramAdmin.back': 'ត្រឡប់ទៅ Admin',
  'telegramAdmin.owner': 'ការកំណត់សម្រាប់ម្ចាស់ហាង',
  'telegramAdmin.setupTitle': 'រៀបចំ Bot របស់ហាង',
  'telegramAdmin.stepOne': 'បើក @BotFather ជ្រើស Bot របស់ហាង រួចចូល Login Widget។ បើមិនទាន់មាន Bot សូមបង្កើត Bot ជាមុន។',
  'telegramAdmin.openBotFather': 'បើក BotFather',
  'telegramAdmin.stepTwo': 'ក្នុង Allowed URLs បន្ថែមលីងទាំងពីរខាងក្រោម។ រក្សា Signing algorithm ជា RS256។',
  'telegramAdmin.origin': 'លីងគេហទំព័រ',
  'telegramAdmin.loginUrl': 'លីងចូលគណនី',
  'telegramAdmin.copy': 'ចម្លង',
  'telegramAdmin.copied': 'បានចម្លងលីងរួចហើយ។',
  'telegramAdmin.copyManual': 'សូមជ្រើសលីង ហើយចម្លងដោយផ្ទាល់។',
  'telegramAdmin.stepThree': 'ចម្លង Client ID ពី Login Widget មកបញ្ចូលខាងក្រោម រួចបើកការចូលតាម Telegram និងរក្សាទុក។',
  'telegramAdmin.clientId': 'Client ID របស់ Telegram Bot',
  'telegramAdmin.clientIdHelp': 'បញ្ចូល Client ID សាធារណៈជាលេខ ដែលបង្ហាញក្នុង BotFather។',
  'telegramAdmin.enabled': 'បើកឱ្យភ្ញៀវចូលតាម Telegram',
  'telegramAdmin.enabledHelp': 'គណនីហាងរបស់ភ្ញៀវនឹងត្រូវបង្កើតនៅពេលចូលតាម Telegram ជាលើកដំបូង។',
  'telegramAdmin.active': 'បានបើកក្នុងហាង',
  'telegramAdmin.inactive': 'មិនទាន់បើក',
  'telegramAdmin.save': 'រក្សាទុកការកំណត់',
  'telegramAdmin.saving': 'កំពុងរក្សាទុក…',
  'telegramAdmin.saved': 'បានរក្សាទុកការកំណត់ Telegram។ សូមសាកចូលនៅទំព័រភ្ញៀវ បន្ទាប់ពីបានបន្ថែម Allowed URLs ក្នុង BotFather។',
  'telegramAdmin.loadError': 'មិនអាចផ្ទុកការកំណត់ Telegram បាន។ សូមសាកម្ដងទៀត។',
  'telegramAdmin.saveError': 'មិនអាចរក្សាទុកការកំណត់បាន។ សូមពិនិត្យការភ្ជាប់ ហើយសាកម្ដងទៀត។',
  'telegramAdmin.invalidId': 'សូមបញ្ចូល Client ID ជាលេខត្រឹមត្រូវពី BotFather។',
  'telegramAdmin.authError': 'សូមចូលគណនីម្ចាស់ហាងម្ដងទៀត ដើម្បីកែការកំណត់នេះ។',
  'telegramAdmin.retry': 'សាកម្ដងទៀត',
  'telegramAdmin.testLogin': 'បើកទំព័រចូលរបស់ភ្ញៀវ',
  'telegramAdmin.docs': 'ការណែនាំផ្លូវការរបស់ Telegram',
};

export const TELEGRAM_ADMIN_CONTENT: ContentDefinition[] = Object.entries(copy).map(([key, defaultValue]) => ({
  key, group: 'telegram', label: defaultValue, defaultValue,
  maxLength: defaultValue.length > 60 ? 2000 : 180, multiline: defaultValue.length > 60,
}));

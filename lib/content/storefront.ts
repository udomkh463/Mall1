import type { ContentDefinition } from './types';

/** Canonical delivery values are retained for stored addresses; their display labels are editable. */
export const DELIVERY_PROVINCES = [
  "ភ្នំពេញ",
  "កណ្ដាល",
  "សៀមរាប",
  "បាត់ដំបង",
  "ព្រះសីហនុ",
  "កំពង់ចាម",
  "កំពង់ស្ពឺ",
  "កំពត",
  "កំពង់ធំ",
  "តាកែវ",
  "បន្ទាយមានជ័យ",
  "កែប",
  "កោះកុង",
  "កំពង់ឆ្នាំង",
  "ក្រចេះ",
  "មណ្ឌលគិរី",
  "ឧត្ដរមានជ័យ",
  "ប៉ៃលិន",
  "ព្រះវិហារ",
  "ព្រៃវែង",
  "ពោធិ៍សាត់",
  "រតនគិរី",
  "ស្ទឹងត្រែង",
  "ស្វាយរៀង",
  "ត្បូងឃ្មុំ"
] as const;

/** Known customer-facing API messages use editable display copy without changing server validation. */
export const STOREFRONT_ERROR_KEYS: Record<string,string> = {
  "Database is not ready. Please try again after the store deployment finishes.": "messages.api.storageUnavailable",
  "Please sign in to save your cart and place a test order.": "messages.api.signInRequired",
  "Please submit this form from the store website.": "messages.api.originMismatch",
  "Use JSON for this request.": "messages.api.jsonRequired",
  "This form is too large.": "messages.api.formTooLarge",
  "This form contains invalid JSON.": "messages.api.invalidJson",
  "A JSON object is required.": "messages.api.objectRequired",
  "Unable to save or load store data. Please try again.": "messages.api.serverError",
  "Save up to 20 delivery addresses.": "messages.api.addressLimit",
  "Address IDs must be unique.": "messages.api.duplicateAddress",
  "Save up to 200 favorite products.": "messages.api.favoriteLimit",
  "Use a unique request ID of at least 8 characters.": "messages.api.requestId",
  "Only test cash-on-delivery orders are available. No payment is collected.": "messages.api.paymentUnavailable",
  "Coupon code was not found.": "messages.api.invalidCoupon",
  "Stock changed while checking out. Please review your cart and try again.": "messages.api.stockChanged",
  "Choose 1–50 products for your order.": "messages.api.orderLimit",
  "Invalid cart item.": "messages.api.invalidItem",
  "One of these products is no longer available. Please update your cart.": "messages.api.productUnavailable",
  "Choose an available product option.": "messages.api.invalidVariant",
  "Maximum quantity is 99 per product option.": "messages.api.quantityLimit",
  "Please provide your delivery details.": "messages.api.deliveryRequired",
  "Please enter a valid phone number.": "messages.api.invalidPhone",
  "This coupon is not active.": "messages.api.inactiveCoupon"
};
export const STOREFRONT_ERROR_FIELDS: Record<string,string> = {
  "Name": "messages.field.0",
  "Phone": "messages.field.1",
  "Delivery address": "messages.field.2",
  "City / province": "messages.field.3",
  "Delivery note": "messages.field.4",
  "Address ID": "messages.field.5",
  "Product ID": "messages.field.6",
  "Quantity": "messages.field.7",
  "Variant": "messages.field.8",
  "Amount": "messages.field.9"
};

/** Merchant-editable copy and media. Product/customer data remain in their dedicated editors. */
export const STOREFRONT_CONTENT: ContentDefinition[] = [
  {
    "key": "home.heroTitle",
    "group": "home",
    "label": "ជំនួសចំណងជើងស្វាគមន៍ទំព័រដើម (លំនាំដើមយកពីការកំណត់ហាង)",
    "defaultValue": "ទិញងាយៗ រីករាយរាល់ថ្ងៃ"
  },
  {
    "key": "home.heroSubtitle",
    "group": "home",
    "label": "ជំនួសអត្ថបទស្វាគមន៍ទំព័រដើម (លំនាំដើមយកពីការកំណត់ហាង)",
    "defaultValue": "ស្វែងរកទំនិញដែលអ្នកចូលចិត្ត សម្រាប់ជីវិតប្រចាំថ្ងៃ",
    "multiline": true
  },
  {
    "key": "home.announcement",
    "group": "home",
    "label": "ជំនួសអត្ថបទជូនដំណឹងទំព័រដើម (លំនាំដើមយកពីការកំណត់ហាង)",
    "defaultValue": "សូមស្វាគមន៍មកកាន់ {brand} — ជ្រើសរើសទំនិញដែលអ្នកចូលចិត្ត",
    "multiline": true
  },
  {
    "key": "home.contactPhone",
    "group": "home",
    "label": "អត្ថបទទំនាក់ទំនង និងលេខទូរស័ព្ទ",
    "defaultValue": "ទំនាក់ទំនង{phone}"
  },
  {
    "key": "home.defaultPhone",
    "group": "home",
    "label": "លេខទំនាក់ទំនងនៅពេលមិនទាន់កំណត់",
    "defaultValue": "0886793739"
  },
  {
    "key": "home.prototype",
    "group": "home",
    "label": "អត្ថបទខាងក្រោមទំព័រដើម",
    "defaultValue": "{brand} · កំណែគំរូសាកល្បង "
  },
  {
    "key": "tutorial.cardTitle",
    "group": "tutorial",
    "label": "ចំណងជើងកាតការណែនាំបញ្ជាទិញ",
    "defaultValue": "របៀបបញ្ជាទិញទំនិញក្នុងអេប {brand}"
  },
  {
    "key": "promotions.rewardsImageAlt",
    "group": "promotions",
    "label": "ការពិពណ៌នារូបបដារង្វាន់",
    "defaultValue": "បដាផ្តល់រង្វាន់ {brand}"
  },
  {
    "key": "catalog.viewProduct",
    "group": "catalog",
    "label": "ប៊ូតុងមើលទំនិញ",
    "defaultValue": "មើល {name}"
  },
  {
    "key": "catalog.addProduct",
    "group": "catalog",
    "label": "ប៊ូតុងបន្ថែមទំនិញ",
    "defaultValue": "បន្ថែម {name}"
  },
  {
    "key": "cart.decreaseProduct",
    "group": "cart",
    "label": "ប៊ូតុងបន្ថយចំនួនទំនិញ",
    "defaultValue": "បន្ថយ {name}"
  },
  {
    "key": "cart.removeProduct",
    "group": "cart",
    "label": "ប៊ូតុងលុបទំនិញ",
    "defaultValue": "លុប {name}"
  },
  {
    "key": "coupons.minimumError",
    "group": "coupons",
    "label": "សារមិនទាន់ដល់ចំនួនទិញអប្បបរមា",
    "defaultValue": "ត្រូវទិញយ៉ាងតិច {amount}"
  },
  {
    "key": "coupons.applied",
    "group": "coupons",
    "label": "សារបានប្រើគូប៉ុង",
    "defaultValue": "បានប្រើគូប៉ុង {code}"
  },
  {
    "key": "coupons.selected",
    "group": "coupons",
    "label": "សារបានជ្រើសគូប៉ុង",
    "defaultValue": "បានជ្រើសគូប៉ុង {code}"
  },
  {
    "key": "catalog.searchResults",
    "group": "catalog",
    "label": "ចំណងជើងលទ្ធផលស្វែងរក",
    "defaultValue": "លទ្ធផលសម្រាប់ «{query}»"
  },
  {
    "key": "catalog.itemCount",
    "group": "catalog",
    "label": "ចំនួនមុខទំនិញ",
    "defaultValue": "{count} មុខ"
  },
  {
    "key": "cart.subtotalLabel",
    "group": "cart",
    "label": "តម្លៃទំនិញក្នុងសេចក្ដីសង្ខេប",
    "defaultValue": "តម្លៃទំនិញ ({count})"
  },
  {
    "key": "cart.discountLabel",
    "group": "cart",
    "label": "បញ្ចុះតម្លៃក្នុងសេចក្ដីសង្ខេប",
    "defaultValue": "បញ្ចុះតម្លៃ ({code})"
  },
  {
    "key": "cart.removeCoupon",
    "group": "cart",
    "label": "ប៊ូតុងដកគូប៉ុង",
    "defaultValue": "ដកគូប៉ុង {code}"
  },
  {
    "key": "coupons.minimumLabel",
    "group": "coupons",
    "label": "ចំណាយអប្បបរមារបស់គូប៉ុង",
    "defaultValue": "ចំណាយអប្បបរមា {amount}"
  },
  {
    "key": "checkout.submitOrder",
    "group": "checkout",
    "label": "ប៊ូតុងបញ្ជូនការបញ្ជាទិញជាមួយតម្លៃ",
    "defaultValue": "បញ្ជូនការបញ្ជាទិញសាកល្បង · {amount}"
  },
  {
    "key": "product.speaker.white",
    "group": "product",
    "label": "ពណ៌សរបស់ឧបករណ៍បំពងសំឡេង",
    "defaultValue": "ស 白色 white"
  },
  {
    "key": "product.speaker.black",
    "group": "product",
    "label": "ពណ៌ខ្មៅរបស់ឧបករណ៍បំពងសំឡេង",
    "defaultValue": "ខ្មៅ 黑色 black"
  },
  {
    "key": "product.speaker.size",
    "group": "product",
    "label": "ទំហំរបស់ឧបករណ៍បំពងសំឡេង",
    "defaultValue": "type c"
  },
  {
    "key": "product.speaker.selectedVariant",
    "group": "product",
    "label": "បង្ហាញពណ៌ និងទំហំរបស់ឧបករណ៍បំពងសំឡេង",
    "defaultValue": "{color} {size}"
  },
  {
    "key": "product.detailImageAlt",
    "group": "product",
    "label": "ការពិពណ៌នារូបព័ត៌មានលម្អិត",
    "defaultValue": "ព័ត៌មានលម្អិត {name} {index}"
  },
  {
    "key": "product.cartCount",
    "group": "product",
    "label": "ប៊ូតុងកន្ត្រកជាមួយចំនួនទំនិញ",
    "defaultValue": "កន្ត្រកទំនិញ {count}"
  },
  {
    "key": "product.stock",
    "group": "product",
    "label": "សារស្តុកនៅផ្ទាំងជ្រើសរើស",
    "defaultValue": "សារពើភ័ណ្ឌ៖ {count}"
  },
  {
    "key": "product.selection",
    "group": "product",
    "label": "ជម្រើសនៅផ្ទាំងជ្រើសរើស",
    "defaultValue": "បានជ្រើសរើស៖ {variant}"
  },
  {
    "key": "support.channel.telegram",
    "group": "support",
    "label": "ឈ្មោះតំណ Telegram",
    "defaultValue": "Telegram"
  },
  {
    "key": "support.channel.facebook",
    "group": "support",
    "label": "ឈ្មោះតំណ Facebook",
    "defaultValue": "Facebook"
  },
  {
    "key": "storefront.orders.text001",
    "group": "orders",
    "label": "រង់ចាំបញ្ជាក់",
    "defaultValue": "រង់ចាំបញ្ជាក់",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text002",
    "group": "orders",
    "label": "បានបញ្ជាក់",
    "defaultValue": "បានបញ្ជាក់",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text003",
    "group": "orders",
    "label": "កំពុងដឹកជញ្ជូន",
    "defaultValue": "កំពុងដឹកជញ្ជូន",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text004",
    "group": "orders",
    "label": "បានបញ្ចប់",
    "defaultValue": "បានបញ្ចប់",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text005",
    "group": "orders",
    "label": "បានបោះបង់",
    "defaultValue": "បានបោះបង់",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text001",
    "group": "messages",
    "label": "មិនអាចរក្សាទុកបាន។ សូមព្យាយាមម្តងទៀត។",
    "defaultValue": "មិនអាចរក្សាទុកបាន។ សូមព្យាយាមម្តងទៀត។",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text002",
    "group": "messages",
    "label": "មិនអាចផ្ទុកកន្ត្រកពីគណនីបាន។",
    "defaultValue": "មិនអាចផ្ទុកកន្ត្រកពីគណនីបាន។",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text003",
    "group": "messages",
    "label": "កន្ត្រករក្សាទុកលើឧបករណ៍នេះ។ ការភ្ជាប់គណនីមិនបានសម្រេច។",
    "defaultValue": "កន្ត្រករក្សាទុកលើឧបករណ៍នេះ។ ការភ្ជាប់គណនីមិនបានសម្រេច។",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text004",
    "group": "messages",
    "label": "បានដកទំនិញដែលលែងមានចេញពីកន្ត្រក។",
    "defaultValue": "បានដកទំនិញដែលលែងមានចេញពីកន្ត្រក។",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text006",
    "group": "orders",
    "label": "មិនអាចផ្ទុកការបញ្ជាទិញថ្មីបាន។",
    "defaultValue": "មិនអាចផ្ទុកការបញ្ជាទិញថ្មីបាន។",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text005",
    "group": "messages",
    "label": "ទំនិញនេះអស់ស្តុកហើយ",
    "defaultValue": "ទំនិញនេះអស់ស្តុកហើយ",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text006",
    "group": "messages",
    "label": "សូមជ្រើសជម្រើសទំនិញម្ដងទៀត",
    "defaultValue": "សូមជ្រើសជម្រើសទំនិញម្ដងទៀត",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text007",
    "group": "messages",
    "label": "ចំនួនអតិបរមា ៩៩ ក្នុងមួយជម្រើស",
    "defaultValue": "ចំនួនអតិបរមា ៩៩ ក្នុងមួយជម្រើស",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text008",
    "group": "messages",
    "label": "ចំនួនលើសស្តុកដែលមាន",
    "defaultValue": "ចំនួនលើសស្តុកដែលមាន",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text009",
    "group": "messages",
    "label": "បានបន្ថែមទៅកន្ត្រកទំនិញ",
    "defaultValue": "បានបន្ថែមទៅកន្ត្រកទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text010",
    "group": "messages",
    "label": "លេខកូដនេះមិនត្រឹមត្រូវ ឬផុតកំណត់។",
    "defaultValue": "លេខកូដនេះមិនត្រឹមត្រូវ ឬផុតកំណត់។",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text011",
    "group": "messages",
    "label": "សូមចូលគណនី មុនបញ្ជាទិញ។",
    "defaultValue": "សូមចូលគណនី មុនបញ្ជាទិញ។",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text012",
    "group": "messages",
    "label": "បានរក្សាទុកព័ត៌មានគណនី",
    "defaultValue": "បានរក្សាទុកព័ត៌មានគណនី",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text013",
    "group": "messages",
    "label": "បានរក្សាទុកអាសយដ្ឋាន",
    "defaultValue": "បានរក្សាទុកអាសយដ្ឋាន",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text014",
    "group": "messages",
    "label": "បានកំណត់អាសយដ្ឋានដើម",
    "defaultValue": "បានកំណត់អាសយដ្ឋានដើម",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text015",
    "group": "messages",
    "label": "បានចម្លងតំណទំនិញ",
    "defaultValue": "បានចម្លងតំណទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text016",
    "group": "messages",
    "label": "អ្នកអាចចម្លងតំណនៅក្នុងរបារអាសយដ្ឋាន។",
    "defaultValue": "អ្នកអាចចម្លងតំណនៅក្នុងរបារអាសយដ្ឋាន។",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text001",
    "group": "account",
    "label": "ពិន្ទុរបស់ខ្ញុំ",
    "defaultValue": "ពិន្ទុរបស់ខ្ញុំ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text002",
    "group": "account",
    "label": "មិនទាន់មានកម្មវិធីសន្សំពិន្ទុសម្រាប់ហាងសាកល្បងនេះ។ ពិន្ទុបច្ចុប្បន្នរបស់អ្នកគឺ ០។",
    "defaultValue": "មិនទាន់មានកម្មវិធីសន្សំពិន្ទុសម្រាប់ហាងសាកល្បងនេះ។ ពិន្ទុបច្ចុប្បន្នរបស់អ្នកគឺ ០។",
    "maxLength": 4000,
    "multiline": true
  },
  {
    "key": "storefront.account.text003",
    "group": "account",
    "label": "សុវត្ថិភាពគណនី",
    "defaultValue": "សុវត្ថិភាពគណនី",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text004",
    "group": "account",
    "label": "អ្នកអាចចូលគណនីហាងតាម Telegram ឬគណនី ChatGPT ដែលអ្នកធ្លាប់ប្រើ។ ការបញ្ជាក់គណនីធ្វើនៅលើទំព័ររបស់សេវានោះ។",
    "defaultValue": "អ្នកអាចចូលគណនីហាងតាម Telegram ឬគណនី ChatGPT ដែលអ្នកធ្លាប់ប្រើ។ ការបញ្ជាក់គណនីធ្វើនៅលើទំព័ររបស់សេវានោះ។",
    "maxLength": 4000,
    "multiline": true
  },
  {
    "key": "storefront.account.text005",
    "group": "account",
    "label": "តម្លៃដុំ",
    "defaultValue": "តម្លៃដុំ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text006",
    "group": "account",
    "label": "សម្រាប់ការទិញច្រើន សូមទាក់ទងម្ចាស់ហាងដើម្បីពិនិត្យតម្លៃ និងស្តុក។ មិនទាន់មានតារាងតម្លៃដុំសម្រាប់កំណែសាកល្បងនេះទេ។",
    "defaultValue": "សម្រាប់ការទិញច្រើន សូមទាក់ទងម្ចាស់ហាងដើម្បីពិនិត្យតម្លៃ និងស្តុក។ មិនទាន់មានតារាងតម្លៃដុំសម្រាប់កំណែសាកល្បងនេះទេ។",
    "maxLength": 4000,
    "multiline": true
  },
  {
    "key": "storefront.account.text007",
    "group": "account",
    "label": "កក់ទំនិញ",
    "defaultValue": "កក់ទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text008",
    "group": "account",
    "label": "មុខងារកក់ទំនិញមិនទាន់បើក។ អ្នកអាចរក្សាទុកទំនិញក្នុងបញ្ជីចូលចិត្ត ហើយត្រឡប់មកមើលនៅពេលក្រោយ។",
    "defaultValue": "មុខងារកក់ទំនិញមិនទាន់បើក។ អ្នកអាចរក្សាទុកទំនិញក្នុងបញ្ជីចូលចិត្ត ហើយត្រឡប់មកមើលនៅពេលក្រោយ។",
    "maxLength": 4000,
    "multiline": true
  },
  {
    "key": "storefront.account.text009",
    "group": "account",
    "label": "មតិយោបល់",
    "defaultValue": "មតិយោបល់",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text010",
    "group": "account",
    "label": "សម្រាប់មតិយោបល់ និងសំណួរ សូមប្រើព័ត៌មានទំនាក់ទំនងរបស់ម្ចាស់ហាងខាងក្រោម។",
    "defaultValue": "សម្រាប់មតិយោបល់ និងសំណួរ សូមប្រើព័ត៌មានទំនាក់ទំនងរបស់ម្ចាស់ហាងខាងក្រោម។",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text001",
    "group": "catalog",
    "label": "អស់ស្តុក",
    "defaultValue": "អស់ស្តុក",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text002",
    "group": "catalog",
    "label": "របៀបបញ្ជាទិញ",
    "defaultValue": "របៀបបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text003",
    "group": "catalog",
    "label": "មើលរបៀបបញ្ជាទិញ",
    "defaultValue": "មើលរបៀបបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text004",
    "group": "catalog",
    "label": "រកមិនឃើញទំនិញ",
    "defaultValue": "រកមិនឃើញទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text005",
    "group": "catalog",
    "label": "សាកល្បងពាក្យស្វែងរក ឬប្រភេទទំនិញផ្សេង។",
    "defaultValue": "សាកល្បងពាក្យស្វែងរក ឬប្រភេទទំនិញផ្សេង។",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text006",
    "group": "catalog",
    "label": "មើលទំនិញទាំងអស់",
    "defaultValue": "មើលទំនិញទាំងអស់",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text001",
    "group": "cart",
    "label": "សង្ខេបការបញ្ជាទិញ",
    "defaultValue": "សង្ខេបការបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text002",
    "group": "cart",
    "label": "ថ្លៃដឹកជញ្ជូនសាកល្បង",
    "defaultValue": "ថ្លៃដឹកជញ្ជូនសាកល្បង",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text003",
    "group": "cart",
    "label": "ឥតគិតថ្លៃ",
    "defaultValue": "ឥតគិតថ្លៃ",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text004",
    "group": "cart",
    "label": "លេខកូដគូប៉ុង",
    "defaultValue": "លេខកូដគូប៉ុង",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text005",
    "group": "cart",
    "label": "ប្រើ",
    "defaultValue": "ប្រើ",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text006",
    "group": "cart",
    "label": "សរុប",
    "defaultValue": "សរុប",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text007",
    "group": "cart",
    "label": "បន្តការបញ្ជាទិញ",
    "defaultValue": "បន្តការបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text008",
    "group": "cart",
    "label": "ការបញ្ជាទិញសាកល្បង · មិនគិតប្រាក់",
    "defaultValue": "ការបញ្ជាទិញសាកល្បង · មិនគិតប្រាក់",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text011",
    "group": "account",
    "label": "សូមចូលគណនីរបស់អ្នក",
    "defaultValue": "សូមចូលគណនីរបស់អ្នក",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text012",
    "group": "account",
    "label": "រក្សាទុកអាសយដ្ឋាន កន្ត្រក និងការបញ្ជាទិញរបស់អ្នក។",
    "defaultValue": "រក្សាទុកអាសយដ្ឋាន កន្ត្រក និងការបញ្ជាទិញរបស់អ្នក។",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text013",
    "group": "account",
    "label": "ចូល ឬបង្កើតគណនី",
    "defaultValue": "ចូល ឬបង្កើតគណនី",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text001",
    "group": "support",
    "label": "ទំនាក់ទំនងហាង",
    "defaultValue": "ទំនាក់ទំនងហាង",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text002",
    "group": "support",
    "label": "ម្ចាស់ហាងមិនទាន់កំណត់ព័ត៌មានទំនាក់ទំនង។",
    "defaultValue": "ម្ចាស់ហាងមិនទាន់កំណត់ព័ត៌មានទំនាក់ទំនង។",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text003",
    "group": "support",
    "label": "Telegram",
    "defaultValue": "Telegram",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text004",
    "group": "support",
    "label": "Facebook",
    "defaultValue": "Facebook",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text007",
    "group": "catalog",
    "label": "ភាសា...",
    "defaultValue": "ភាសា...",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text008",
    "group": "catalog",
    "label": "បញ្ចូលស្វែងរកពាក្យគន្លឹះ",
    "defaultValue": "បញ្ចូលស្វែងរកពាក្យគន្លឹះ",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text009",
    "group": "catalog",
    "label": "ស្វែងរកទំនិញ",
    "defaultValue": "ស្វែងរកទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text010",
    "group": "catalog",
    "label": "ស្វែងរក",
    "defaultValue": "ស្វែងរក",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text011",
    "group": "catalog",
    "label": "សារ",
    "defaultValue": "សារ",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text012",
    "group": "catalog",
    "label": "ទំព័រដើម",
    "defaultValue": "ទំព័រដើម",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text013",
    "group": "catalog",
    "label": "ប្រម៉ូសិន",
    "defaultValue": "ប្រម៉ូសិន",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text014",
    "group": "catalog",
    "label": "ប្រភេទ",
    "defaultValue": "ប្រភេទ",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text017",
    "group": "messages",
    "label": "មិនអាចភ្ជាប់ហាងបាន។ សូមផ្ទុកទំព័រឡើងវិញ។",
    "defaultValue": "មិនអាចភ្ជាប់ហាងបាន។ សូមផ្ទុកទំព័រឡើងវិញ។",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text001",
    "group": "home",
    "label": "ឆាត",
    "defaultValue": "ឆាត",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text002",
    "group": "home",
    "label": "ក្រុម",
    "defaultValue": "ក្រុម",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text003",
    "group": "home",
    "label": "ផេក",
    "defaultValue": "ផេក",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text004",
    "group": "home",
    "label": "ដំណឹង",
    "defaultValue": "ដំណឹង",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text005",
    "group": "home",
    "label": "ប្រម៉ូសិន",
    "defaultValue": "ប្រម៉ូសិន",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text006",
    "group": "home",
    "label": "បដាផ្តល់រង្វាន់ FREE",
    "defaultValue": "បដាផ្តល់រង្វាន់ FREE",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text007",
    "group": "home",
    "label": "បានបង្ហាញទំនិញទាំងអស់",
    "defaultValue": "បានបង្ហាញទំនិញទាំងអស់",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text015",
    "group": "catalog",
    "label": "សរុប",
    "defaultValue": "សរុប",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text016",
    "group": "catalog",
    "label": "ទំនិញថ្មី",
    "defaultValue": "ទំនិញថ្មី",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text017",
    "group": "catalog",
    "label": "តម្លៃ",
    "defaultValue": "តម្លៃ ",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text018",
    "group": "catalog",
    "label": "ប្រភេទ",
    "defaultValue": "ប្រភេទ ",
    "maxLength": 500
  },
  {
    "key": "storefront.catalog.text019",
    "group": "catalog",
    "label": "ទំនិញទាំងអស់",
    "defaultValue": "ទំនិញទាំងអស់",
    "maxLength": 500
  },
  {
    "key": "storefront.categories.text001",
    "group": "categories",
    "label": "ស្វែងរកផលិតផល",
    "defaultValue": "ស្វែងរកផលិតផល",
    "maxLength": 500
  },
  {
    "key": "storefront.categories.text002",
    "group": "categories",
    "label": "ប្រម៉ូសិន",
    "defaultValue": "ប្រម៉ូសិន",
    "maxLength": 500
  },
  {
    "key": "storefront.categories.text003",
    "group": "categories",
    "label": "មិនទាន់មានទំនិញក្នុងប្រភេទនេះ។",
    "defaultValue": "មិនទាន់មានទំនិញក្នុងប្រភេទនេះ។",
    "maxLength": 500
  },
  {
    "key": "storefront.categories.text004",
    "group": "categories",
    "label": "មើលទាំងអស់",
    "defaultValue": "មើលទាំងអស់ ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text001",
    "group": "product",
    "label": "ព័ត៌មានទំនិញ",
    "defaultValue": "ព័ត៌មានទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text002",
    "group": "product",
    "label": "រកមិនឃើញទំនិញ",
    "defaultValue": "រកមិនឃើញទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text003",
    "group": "product",
    "label": "ទំនិញនេះមិនមាននៅក្នុងហាង។",
    "defaultValue": "ទំនិញនេះមិនមាននៅក្នុងហាង។",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text004",
    "group": "product",
    "label": "ទៅទំព័រដើម",
    "defaultValue": "ទៅទំព័រដើម",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text009",
    "group": "cart",
    "label": "កន្រ្តកទំនិញ",
    "defaultValue": "កន្រ្តកទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text010",
    "group": "cart",
    "label": "ទៅជ្រើសទំនិញ",
    "defaultValue": "ទៅជ្រើសទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text011",
    "group": "cart",
    "label": "កន្ត្រកទំនិញទទេ",
    "defaultValue": "កន្ត្រកទំនិញទទេ",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text012",
    "group": "cart",
    "label": "រទេះទិញទំនិញគឺទទេ~",
    "defaultValue": "រទេះទិញទំនិញគឺទទេ~",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text013",
    "group": "cart",
    "label": "ទៅហើយជ្រើសរើសផលិតផលដែលអ្នកចូលចិត្ត",
    "defaultValue": "ទៅហើយជ្រើសរើសផលិតផលដែលអ្នកចូលចិត្ត",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text001",
    "group": "checkout",
    "label": "បញ្ជាក់ការបញ្ជាទិញ",
    "defaultValue": "បញ្ជាក់ការបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text002",
    "group": "checkout",
    "label": "ការបញ្ជាទិញសាកល្បង មិនដកប្រាក់ និងមិនដឹកជញ្ជូនពិត។",
    "defaultValue": "ការបញ្ជាទិញសាកល្បង មិនដកប្រាក់ និងមិនដឹកជញ្ជូនពិត។",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text003",
    "group": "checkout",
    "label": "កំពុងផ្ទុក...",
    "defaultValue": "កំពុងផ្ទុក...",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text004",
    "group": "checkout",
    "label": "កន្ត្រកទំនិញទទេ",
    "defaultValue": "កន្ត្រកទំនិញទទេ",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text005",
    "group": "checkout",
    "label": "សូមជ្រើសរើសទំនិញមុនបញ្ជាទិញ។",
    "defaultValue": "សូមជ្រើសរើសទំនិញមុនបញ្ជាទិញ។",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text006",
    "group": "checkout",
    "label": "មើលទំនិញ",
    "defaultValue": "មើលទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text007",
    "group": "checkout",
    "label": "អាសយដ្ឋានដឹកជញ្ជូន",
    "defaultValue": "អាសយដ្ឋានដឹកជញ្ជូន",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text008",
    "group": "checkout",
    "label": "អាសយដ្ឋានដែលបានរក្សាទុក",
    "defaultValue": "អាសយដ្ឋានដែលបានរក្សាទុក",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text009",
    "group": "checkout",
    "label": "ជ្រើសរើសអាសយដ្ឋាន",
    "defaultValue": "ជ្រើសរើសអាសយដ្ឋាន",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text010",
    "group": "checkout",
    "label": "ទំនិញរបស់អ្នក",
    "defaultValue": "ទំនិញរបស់អ្នក",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text011",
    "group": "checkout",
    "label": "បង់ប្រាក់ពេលទទួលទំនិញ (សាកល្បង)",
    "defaultValue": " បង់ប្រាក់ពេលទទួលទំនិញ (សាកល្បង)",
    "maxLength": 500
  },
  {
    "key": "storefront.checkout.text012",
    "group": "checkout",
    "label": "កំពុងបញ្ជូន...",
    "defaultValue": "កំពុងបញ្ជូន...",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text007",
    "group": "orders",
    "label": "ការបញ្ជាទិញ",
    "defaultValue": "ការបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text008",
    "group": "orders",
    "label": "បញ្ជាទិញបានសម្រេច",
    "defaultValue": "បញ្ជាទិញបានសម្រេច",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text009",
    "group": "orders",
    "label": "លេខការបញ្ជាទិញ",
    "defaultValue": "លេខការបញ្ជាទិញ ",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text010",
    "group": "orders",
    "label": "បានរក្សាទុកការបញ្ជាទិញសាកល្បងរបស់អ្នក។ មិនមានការដកប្រាក់ ឬដឹកជញ្ជូនពិតទេ។",
    "defaultValue": "បានរក្សាទុកការបញ្ជាទិញសាកល្បងរបស់អ្នក។ មិនមានការដកប្រាក់ ឬដឹកជញ្ជូនពិតទេ។",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text011",
    "group": "orders",
    "label": "មើលការបញ្ជាទិញ",
    "defaultValue": "មើលការបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text012",
    "group": "orders",
    "label": "បន្តទិញទំនិញ",
    "defaultValue": "បន្តទិញទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text013",
    "group": "orders",
    "label": "ការបញ្ជាទិញរបស់អ្នក",
    "defaultValue": "ការបញ្ជាទិញរបស់អ្នក",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text014",
    "group": "orders",
    "label": "មើលប្រវត្តិ និងស្ថានភាពការបញ្ជាទិញនៅទីនេះ។",
    "defaultValue": "មើលប្រវត្តិ និងស្ថានភាពការបញ្ជាទិញនៅទីនេះ។",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text014",
    "group": "account",
    "label": "ការរក្សាទុក",
    "defaultValue": "ការរក្សាទុក",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text015",
    "group": "account",
    "label": "បានឃើញ",
    "defaultValue": "បានឃើញ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text016",
    "group": "account",
    "label": "ព័ត៌មានគណនី",
    "defaultValue": "ព័ត៌មានគណនី",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text017",
    "group": "account",
    "label": "ឈ្មោះ",
    "defaultValue": "ឈ្មោះ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text018",
    "group": "account",
    "label": "លេខទូរស័ព្ទ",
    "defaultValue": "លេខទូរស័ព្ទ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text019",
    "group": "account",
    "label": "កំពុងរក្សាទុក...",
    "defaultValue": "កំពុងរក្សាទុក...",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text020",
    "group": "account",
    "label": "រក្សាទុក",
    "defaultValue": "រក្សាទុក",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text015",
    "group": "orders",
    "label": "ការបញ្ជាទិញរបស់ខ្ញុំ",
    "defaultValue": "ការបញ្ជាទិញរបស់ខ្ញុំ",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text016",
    "group": "orders",
    "label": "ទាំងអស់",
    "defaultValue": "ទាំងអស់",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text017",
    "group": "orders",
    "label": "សរុប",
    "defaultValue": "សរុប ",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text018",
    "group": "orders",
    "label": "ព័ត៌មានដឹកជញ្ជូន",
    "defaultValue": "ព័ត៌មានដឹកជញ្ជូន ",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text019",
    "group": "orders",
    "label": "ការបញ្ជាទិញសាកល្បង · មិនទាន់បង់ប្រាក់",
    "defaultValue": "ការបញ្ជាទិញសាកល្បង · មិនទាន់បង់ប្រាក់",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text020",
    "group": "orders",
    "label": "មិនទាន់មានការបញ្ជាទិញ",
    "defaultValue": "មិនទាន់មានការបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text021",
    "group": "orders",
    "label": "ការបញ្ជាទិញរបស់អ្នកនឹងបង្ហាញនៅទីនេះ។",
    "defaultValue": "ការបញ្ជាទិញរបស់អ្នកនឹងបង្ហាញនៅទីនេះ។",
    "maxLength": 500
  },
  {
    "key": "storefront.orders.text022",
    "group": "orders",
    "label": "ទៅជ្រើសទំនិញ",
    "defaultValue": "ទៅជ្រើសទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text001",
    "group": "addresses",
    "label": "អាសយដ្ឋានរបស់ខ្ញុំ",
    "defaultValue": "អាសយដ្ឋានរបស់ខ្ញុំ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text002",
    "group": "addresses",
    "label": "អាសយដ្ឋានដើម",
    "defaultValue": "អាសយដ្ឋានដើម",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text003",
    "group": "addresses",
    "label": "កំណត់ជាអាសយដ្ឋានដើម",
    "defaultValue": "កំណត់ជាអាសយដ្ឋានដើម",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text004",
    "group": "addresses",
    "label": "បន្ថែមអាសយដ្ឋាន",
    "defaultValue": "បន្ថែមអាសយដ្ឋាន",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text005",
    "group": "addresses",
    "label": "កំពុងរក្សាទុក...",
    "defaultValue": "កំពុងរក្សាទុក...",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text006",
    "group": "addresses",
    "label": "រក្សាទុកអាសយដ្ឋាន",
    "defaultValue": "រក្សាទុកអាសយដ្ឋាន",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text007",
    "group": "addresses",
    "label": "បោះបង់",
    "defaultValue": "បោះបង់",
    "maxLength": 500
  },
  {
    "key": "storefront.coupons.text001",
    "group": "coupons",
    "label": "បណ្ណ័ប្រម៉ូសិន",
    "defaultValue": "បណ្ណ័ប្រម៉ូសិន",
    "maxLength": 500
  },
  {
    "key": "storefront.coupons.text002",
    "group": "coupons",
    "label": "បញ្ចុះតម្លៃ",
    "defaultValue": "បញ្ចុះតម្លៃ",
    "maxLength": 500
  },
  {
    "key": "storefront.coupons.text003",
    "group": "coupons",
    "label": "ប្រើគូប៉ុងនេះ",
    "defaultValue": "ប្រើគូប៉ុងនេះ",
    "maxLength": 500
  },
  {
    "key": "storefront.coupons.text004",
    "group": "coupons",
    "label": "មិនទាន់មានគូប៉ុង",
    "defaultValue": "មិនទាន់មានគូប៉ុង",
    "maxLength": 500
  },
  {
    "key": "storefront.coupons.text005",
    "group": "coupons",
    "label": "គូប៉ុងថ្មីនឹងបង្ហាញនៅទីនេះ។",
    "defaultValue": "គូប៉ុងថ្មីនឹងបង្ហាញនៅទីនេះ។",
    "maxLength": 500
  },
  {
    "key": "storefront.coupons.text006",
    "group": "coupons",
    "label": "មើលទំនិញ",
    "defaultValue": "មើលទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.tutorial.text001",
    "group": "tutorial",
    "label": "របៀបបញ្ជាទិញ",
    "defaultValue": "របៀបបញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.tutorial.text002",
    "group": "tutorial",
    "label": "របៀបបញ្ជាទិញទំនិញ",
    "defaultValue": "របៀបបញ្ជាទិញទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.tutorial.text003",
    "group": "tutorial",
    "label": "ជ្រើសរើសទំនិញ ហើយចុច «បន្ថែមទៅកន្ត្រក»។",
    "defaultValue": "ជ្រើសរើសទំនិញ ហើយចុច «បន្ថែមទៅកន្ត្រក»។",
    "maxLength": 500
  },
  {
    "key": "storefront.tutorial.text004",
    "group": "tutorial",
    "label": "ពិនិត្យទំនិញ ចំនួន និងគូប៉ុងនៅក្នុងកន្ត្រក។",
    "defaultValue": "ពិនិត្យទំនិញ ចំនួន និងគូប៉ុងនៅក្នុងកន្ត្រក។",
    "maxLength": 500
  },
  {
    "key": "storefront.tutorial.text005",
    "group": "tutorial",
    "label": "ចូលគណនី និងបំពេញអាសយដ្ឋានដឹកជញ្ជូន។",
    "defaultValue": "ចូលគណនី និងបំពេញអាសយដ្ឋានដឹកជញ្ជូន។",
    "maxLength": 500
  },
  {
    "key": "storefront.tutorial.text006",
    "group": "tutorial",
    "label": "បញ្ជូនការបញ្ជាទិញសាកល្បង ហើយពិនិត្យស្ថានភាពក្នុងគណនី។",
    "defaultValue": "បញ្ជូនការបញ្ជាទិញសាកល្បង ហើយពិនិត្យស្ថានភាពក្នុងគណនី។",
    "maxLength": 500
  },
  {
    "key": "storefront.tutorial.text007",
    "group": "tutorial",
    "label": "រូបភាព និងតម្លៃ $0.01 នៅទំព័រដើមជាគំរូយោង។ ការអានការណែនាំនេះឥតគិតថ្លៃ។",
    "defaultValue": "រូបភាព និងតម្លៃ $0.01 នៅទំព័រដើមជាគំរូយោង។ ការអានការណែនាំនេះឥតគិតថ្លៃ។",
    "maxLength": 500
  },
  {
    "key": "storefront.tutorial.text008",
    "group": "tutorial",
    "label": "ចាប់ផ្តើមជ្រើសរើសទំនិញ",
    "defaultValue": "ចាប់ផ្តើមជ្រើសរើសទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.promotions.text001",
    "group": "promotions",
    "label": "ប្រម៉ូសិន",
    "defaultValue": "ប្រម៉ូសិន",
    "maxLength": 500
  },
  {
    "key": "storefront.promotions.text002",
    "group": "promotions",
    "label": "បដាគំរូប្រម៉ូសិន",
    "defaultValue": "បដាគំរូប្រម៉ូសិន",
    "maxLength": 500
  },
  {
    "key": "storefront.promotions.text003",
    "group": "promotions",
    "label": "បដាគំរូរង្វាន់",
    "defaultValue": "បដាគំរូរង្វាន់",
    "maxLength": 500
  },
  {
    "key": "storefront.promotions.text004",
    "group": "promotions",
    "label": "បដាប្រម៉ូសិនគំរូ",
    "defaultValue": "បដាប្រម៉ូសិនគំរូ",
    "maxLength": 500
  },
  {
    "key": "storefront.promotions.text005",
    "group": "promotions",
    "label": "បដាទាំងនេះបង្ហាញសម្រាប់ផ្គូផ្គងរចនាប័ទ្មគេហទំព័រយោង។ មិនមានកម្មវិធីចាប់រង្វាន់ពិតនៅក្នុងកំណែសាកល្បងនេះទេ។",
    "defaultValue": "បដាទាំងនេះបង្ហាញសម្រាប់ផ្គូផ្គងរចនាប័ទ្មគេហទំព័រយោង។ មិនមានកម្មវិធីចាប់រង្វាន់ពិតនៅក្នុងកំណែសាកល្បងនេះទេ។",
    "maxLength": 4000,
    "multiline": true
  },
  {
    "key": "storefront.promotions.text006",
    "group": "promotions",
    "label": "មើលគូប៉ុងដែលអាចប្រើបាន",
    "defaultValue": "មើលគូប៉ុងដែលអាចប្រើបាន",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text006",
    "group": "support",
    "label": "ជំនួយ និងទំនាក់ទំនង",
    "defaultValue": "ជំនួយ និងទំនាក់ទំនង",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text007",
    "group": "support",
    "label": "សំណួរញឹកញាប់",
    "defaultValue": "សំណួរញឹកញាប់",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text008",
    "group": "support",
    "label": "តើបញ្ជាទិញទំនិញយ៉ាងដូចម្តេច?",
    "defaultValue": "តើបញ្ជាទិញទំនិញយ៉ាងដូចម្តេច?",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text009",
    "group": "support",
    "label": "ជ្រើសរើសទំនិញ បន្ថែមទៅកន្ត្រក ចូលគណនី បំពេញអាសយដ្ឋាន រួចបញ្ជូនការបញ្ជាទិញ។",
    "defaultValue": "ជ្រើសរើសទំនិញ បន្ថែមទៅកន្ត្រក ចូលគណនី បំពេញអាសយដ្ឋាន រួចបញ្ជូនការបញ្ជាទិញ។",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text010",
    "group": "support",
    "label": "តើមានការទូទាត់ពិតឬទេ?",
    "defaultValue": "តើមានការទូទាត់ពិតឬទេ?",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text011",
    "group": "support",
    "label": "នេះជាកំណែសាកល្បង។ ការបញ្ជាទិញត្រូវបានរក្សាទុក ប៉ុន្តែមិនដកប្រាក់ និងមិនដឹកជញ្ជូនពិតទេ។",
    "defaultValue": "នេះជាកំណែសាកល្បង។ ការបញ្ជាទិញត្រូវបានរក្សាទុក ប៉ុន្តែមិនដកប្រាក់ និងមិនដឹកជញ្ជូនពិតទេ។",
    "maxLength": 4000,
    "multiline": true
  },
  {
    "key": "storefront.support.text012",
    "group": "support",
    "label": "តើមើលការបញ្ជាទិញនៅឯណា?",
    "defaultValue": "តើមើលការបញ្ជាទិញនៅឯណា?",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text013",
    "group": "support",
    "label": "ចុច «គណនី» ហើយជ្រើស «ការបញ្ជាទិញរបស់ខ្ញុំ»។",
    "defaultValue": "ចុច «គណនី» ហើយជ្រើស «ការបញ្ជាទិញរបស់ខ្ញុំ»។",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text014",
    "group": "support",
    "label": "តើប្រើគូប៉ុងយ៉ាងដូចម្តេច?",
    "defaultValue": "តើប្រើគូប៉ុងយ៉ាងដូចម្តេច?",
    "maxLength": 500
  },
  {
    "key": "storefront.support.text015",
    "group": "support",
    "label": "បញ្ចូលលេខកូដនៅក្នុងកន្ត្រក រួចចុច «ប្រើ»។ តម្លៃទំនិញត្រូវដល់ចំនួនទិញអប្បបរមារបស់គូប៉ុង។",
    "defaultValue": "បញ្ចូលលេខកូដនៅក្នុងកន្ត្រក រួចចុច «ប្រើ»។ តម្លៃទំនិញត្រូវដល់ចំនួនទិញអប្បបរមារបស់គូប៉ុង។",
    "maxLength": 4000,
    "multiline": true
  },
  {
    "key": "storefront.support.text016",
    "group": "support",
    "label": "គេហទំព័រគំរូនេះបង្កើតដោយឡែកពីហាង 169 Mall ដើម។",
    "defaultValue": "គេហទំព័រគំរូនេះបង្កើតដោយឡែកពីហាង 169 Mall ដើម។",
    "maxLength": 500
  },
  {
    "key": "storefront.points.text001",
    "group": "account",
    "label": "ព័ត៌មានគណនី",
    "defaultValue": "ព័ត៌មានគណនី",
    "maxLength": 500
  },
  {
    "key": "storefront.points.text002",
    "group": "account",
    "label": "បញ្ជីចូលចិត្ត",
    "defaultValue": "បញ្ជីចូលចិត្ត",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text005",
    "group": "product",
    "label": "ទំព័រ",
    "defaultValue": "ទំព័រ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text006",
    "group": "product",
    "label": "រកមិនឃើញទំព័រ",
    "defaultValue": "រកមិនឃើញទំព័រ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text007",
    "group": "product",
    "label": "សូមត្រឡប់ទៅទំព័រដើម។",
    "defaultValue": "សូមត្រឡប់ទៅទំព័រដើម។",
    "maxLength": 500
  },
  {
    "key": "storefront.cart.text014",
    "group": "cart",
    "label": "បញ្ជាទិញ",
    "defaultValue": "បញ្ជាទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text009",
    "group": "home",
    "label": "ម៉ឺនុយចម្បង",
    "defaultValue": "ម៉ឺនុយចម្បង",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text010",
    "group": "home",
    "label": "ទំព័រដើម",
    "defaultValue": "ទំព័រដើម",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text011",
    "group": "home",
    "label": "ប្រភេទ",
    "defaultValue": "ប្រភេទ",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text012",
    "group": "home",
    "label": "បានឃើញ",
    "defaultValue": "បានឃើញ",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text013",
    "group": "home",
    "label": "កន្រ្តកទំនិញ",
    "defaultValue": "កន្រ្តកទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.home.text014",
    "group": "home",
    "label": "គណនី",
    "defaultValue": "គណនី",
    "maxLength": 500
  },
  {
    "key": "storefront.navigation.text001",
    "group": "navigation",
    "label": "ភាសា",
    "defaultValue": "ភាសា",
    "maxLength": 500
  },
  {
    "key": "storefront.navigation.text002",
    "group": "navigation",
    "label": "បិទ",
    "defaultValue": "បិទ",
    "maxLength": 500
  },
  {
    "key": "storefront.navigation.text003",
    "group": "navigation",
    "label": "ភាសាខ្មែរ",
    "defaultValue": "ភាសាខ្មែរ",
    "maxLength": 500
  },
  {
    "key": "storefront.messages.text018",
    "group": "messages",
    "label": "បិទ",
    "defaultValue": "បិទ",
    "maxLength": 500
  },
  {
    "key": "storefront.navigation.text004",
    "group": "navigation",
    "label": "ត្រឡប់",
    "defaultValue": "ត្រឡប់",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text008",
    "group": "addresses",
    "label": "ឈ្មោះអ្នកទទួល",
    "defaultValue": "ឈ្មោះអ្នកទទួល ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text009",
    "group": "addresses",
    "label": "ឈ្មោះពេញ",
    "defaultValue": "ឈ្មោះពេញ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text010",
    "group": "addresses",
    "label": "លេខទូរស័ព្ទ",
    "defaultValue": "លេខទូរស័ព្ទ ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text011",
    "group": "addresses",
    "label": "ឧ. 012 345 678",
    "defaultValue": "ឧ. 012 345 678",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text012",
    "group": "addresses",
    "label": "អាសយដ្ឋាន",
    "defaultValue": "អាសយដ្ឋាន ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text013",
    "group": "addresses",
    "label": "លេខផ្ទះ ផ្លូវ សង្កាត់ ខណ្ឌ",
    "defaultValue": "លេខផ្ទះ ផ្លូវ សង្កាត់ ខណ្ឌ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text014",
    "group": "addresses",
    "label": "រាជធានី / ខេត្ត",
    "defaultValue": "រាជធានី / ខេត្ត ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text015",
    "group": "addresses",
    "label": "កំណត់ចំណាំ",
    "defaultValue": "កំណត់ចំណាំ",
    "maxLength": 500
  },
  {
    "key": "storefront.addresses.text016",
    "group": "addresses",
    "label": "ព័ត៌មានបន្ថែម (ប្រសិនបើមាន)",
    "defaultValue": "ព័ត៌មានបន្ថែម (ប្រសិនបើមាន)",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text008",
    "group": "product",
    "label": "រូបភាពទំនិញ",
    "defaultValue": "រូបភាពទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text009",
    "group": "product",
    "label": "មើលរូបភាពបន្ទាប់",
    "defaultValue": "មើលរូបភាពបន្ទាប់",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text010",
    "group": "product",
    "label": "ត្រឡប់ទៅទំព័រដើម",
    "defaultValue": "ត្រឡប់ទៅទំព័រដើម",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text011",
    "group": "product",
    "label": "តម្លៃដើម",
    "defaultValue": "តម្លៃដើម",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text012",
    "group": "product",
    "label": "រក្សាទុកទំនិញ",
    "defaultValue": "រក្សាទុកទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text013",
    "group": "product",
    "label": "ការប្រមូល",
    "defaultValue": "ការប្រមូល",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text014",
    "group": "product",
    "label": "ចែករំលែកទំនិញ",
    "defaultValue": "ចែករំលែកទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text015",
    "group": "product",
    "label": "ចែករំលែក",
    "defaultValue": "ចែករំលែក",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text016",
    "group": "product",
    "label": "បានជ្រើសរើស",
    "defaultValue": "បានជ្រើសរើស",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text017",
    "group": "product",
    "label": "ការដឹកជញ្ជូន",
    "defaultValue": "ការដឹកជញ្ជូន",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text018",
    "group": "product",
    "label": "ប្រេស",
    "defaultValue": "ប្រេស",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text019",
    "group": "product",
    "label": "បញ្ជាទិញសាកល្បង",
    "defaultValue": "បញ្ជាទិញសាកល្បង",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text020",
    "group": "product",
    "label": "ការវាយតម្លៃ",
    "defaultValue": "ការវាយតម្លៃ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text021",
    "group": "product",
    "label": "ផលិតផល",
    "defaultValue": "ផលិតផល",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text022",
    "group": "product",
    "label": "មិនទាន់មានការវាយតម្លៃ",
    "defaultValue": "មិនទាន់មានការវាយតម្លៃ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text023",
    "group": "product",
    "label": "សម្រាប់ពេលបច្ចុប្បន្ន",
    "defaultValue": "សម្រាប់ពេលបច្ចុប្បន្ន",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text024",
    "group": "product",
    "label": "មើល",
    "defaultValue": "មើល",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text025",
    "group": "product",
    "label": "បន្ថែម",
    "defaultValue": "បន្ថែម",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text026",
    "group": "product",
    "label": "គំរូហាងទំនិញ",
    "defaultValue": "គំរូហាងទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text027",
    "group": "product",
    "label": "ទៅទិញឥវ៉ាន់",
    "defaultValue": "ទៅទិញឥវ៉ាន់",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text028",
    "group": "product",
    "label": "សេវាអតិថិជន",
    "defaultValue": "សេវាអតិថិជន",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text029",
    "group": "product",
    "label": "ការណែនាំហាង",
    "defaultValue": "ការណែនាំហាង",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text030",
    "group": "product",
    "label": "មើលបន្ថែម",
    "defaultValue": "មើលបន្ថែម ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text031",
    "group": "product",
    "label": "ព័ត៌មានលម្អិត",
    "defaultValue": "ព័ត៌មានលម្អិត",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text032",
    "group": "product",
    "label": "កំណែសាកល្បង · ការបញ្ជាទិញមិនគិតប្រាក់",
    "defaultValue": "កំណែសាកល្បង · ការបញ្ជាទិញមិនគិតប្រាក់",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text033",
    "group": "product",
    "label": "ហាង",
    "defaultValue": "ហាង",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text034",
    "group": "product",
    "label": "សេវា",
    "defaultValue": "សេវា",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text035",
    "group": "product",
    "label": "កន្ត្រក",
    "defaultValue": "កន្ត្រក",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text036",
    "group": "product",
    "label": "បន្ថែមទៅកន្ត្រក",
    "defaultValue": "បន្ថែមទៅកន្ត្រក",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text037",
    "group": "product",
    "label": "ទិញឥឡូវនេះ",
    "defaultValue": "ទិញឥឡូវនេះ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text038",
    "group": "product",
    "label": "អស់ស្តុក",
    "defaultValue": "អស់ស្តុក",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text039",
    "group": "product",
    "label": "បិទជម្រើសទំនិញ",
    "defaultValue": "បិទជម្រើសទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text040",
    "group": "product",
    "label": "颜色",
    "defaultValue": "颜色",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text041",
    "group": "product",
    "label": "大小",
    "defaultValue": "大小",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text042",
    "group": "product",
    "label": "ជម្រើសទំនិញ",
    "defaultValue": "ជម្រើសទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text043",
    "group": "product",
    "label": "បរិមាណទិញ",
    "defaultValue": "បរិមាណទិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text044",
    "group": "product",
    "label": "បន្ថយចំនួន",
    "defaultValue": "បន្ថយចំនួន",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text045",
    "group": "product",
    "label": "បន្ថែមចំនួន",
    "defaultValue": "បន្ថែមចំនួន",
    "maxLength": 500
  },
  {
    "key": "storefront.product.text046",
    "group": "product",
    "label": "បន្ថែមទៅកន្ត្រកទំនិញ",
    "defaultValue": "បន្ថែមទៅកន្ត្រកទំនិញ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text021",
    "group": "account",
    "label": "មិនទាន់បង់ប្រាក់",
    "defaultValue": "មិនទាន់បង់ប្រាក់",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text022",
    "group": "account",
    "label": "មិនទាន់ផ្ញើរចេញ",
    "defaultValue": "មិនទាន់ផ្ញើរចេញ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text023",
    "group": "account",
    "label": "កំពុងផ្ញើរចេញ",
    "defaultValue": "កំពុងផ្ញើរចេញ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text024",
    "group": "account",
    "label": "បានបញ្ចប់",
    "defaultValue": "បានបញ្ចប់",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text025",
    "group": "account",
    "label": "បានបោះបង់",
    "defaultValue": "បានបោះបង់",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text026",
    "group": "account",
    "label": "បណ្ណ័ប្រម៉ូសិន",
    "defaultValue": "បណ្ណ័ប្រម៉ូសិន",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text027",
    "group": "account",
    "label": "ទិញរួមគ្នា",
    "defaultValue": "ទិញរួមគ្នា",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text028",
    "group": "account",
    "label": "ពិន្ទុ",
    "defaultValue": "ពិន្ទុ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text029",
    "group": "account",
    "label": "អាសយដ្ឋាន",
    "defaultValue": "អាសយដ្ឋាន",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text030",
    "group": "account",
    "label": "ជំនួយ",
    "defaultValue": "ជំនួយ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text031",
    "group": "account",
    "label": "ប្រតិកម្ម",
    "defaultValue": "ប្រតិកម្ម",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text032",
    "group": "account",
    "label": "ចូល/ចុះឈ្មោះ",
    "defaultValue": "ចូល/ចុះឈ្មោះ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text033",
    "group": "account",
    "label": "គណនីរបស់ខ្ញុំ",
    "defaultValue": "គណនីរបស់ខ្ញុំ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text034",
    "group": "account",
    "label": "ការកំណត់គណនី",
    "defaultValue": "ការកំណត់គណនី",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text035",
    "group": "account",
    "label": "សារ និងជំនួយ",
    "defaultValue": "សារ និងជំនួយ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text036",
    "group": "account",
    "label": "ចូល",
    "defaultValue": "ចូល",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text037",
    "group": "account",
    "label": "ប្រវត្តិ",
    "defaultValue": "ប្រវត្តិ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text038",
    "group": "account",
    "label": "ការបញ្ជាទិញរបស់ខ្ញុំ",
    "defaultValue": "ការបញ្ជាទិញរបស់ខ្ញុំ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text039",
    "group": "account",
    "label": "មើលទាំងអស់",
    "defaultValue": "មើលទាំងអស់",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text040",
    "group": "account",
    "label": "សេវាកម្មរបស់ខ្ញុំ",
    "defaultValue": "សេវាកម្មរបស់ខ្ញុំ",
    "maxLength": 500
  },
  {
    "key": "storefront.account.text042",
    "group": "account",
    "label": "កំណែសាកល្បង",
    "defaultValue": "កំណែសាកល្បង",
    "maxLength": 500
  },
  {
    "key": "categories.electronics.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ គ្រឿងអគ្គិសនី",
    "defaultValue": "គ្រឿងអគ្គិសនី"
  },
  {
    "key": "categories.electronics.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ គ្រឿងអគ្គិសនី",
    "defaultValue": "/images/pulse4-speaker.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.home.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ ទំនិញទូទៅ",
    "defaultValue": "ទំនិញទូទៅ"
  },
  {
    "key": "categories.home.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ ទំនិញទូទៅ",
    "defaultValue": "/images/kitchen-knife-set.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.shoes.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ ស្បែកជើង",
    "defaultValue": "ស្បែកជើង"
  },
  {
    "key": "categories.bags.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ កាបូប",
    "defaultValue": "កាបូប"
  },
  {
    "key": "categories.bags.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ កាបូប",
    "defaultValue": "/images/women-bag.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.toys.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ សម្ភារៈលេងកុមារ",
    "defaultValue": "សម្ភារៈលេងកុមារ"
  },
  {
    "key": "categories.toys.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ សម្ភារៈលេងកុមារ",
    "defaultValue": "/images/bubble-plane.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.tools.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ ឧបករណ៍ជួសជុល",
    "defaultValue": "ឧបករណ៍ជួសជុល"
  },
  {
    "key": "categories.tools.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ ឧបករណ៍ជួសជុល",
    "defaultValue": "/images/fishing-kit.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.jewelry.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ គ្រឿងបំពាក់",
    "defaultValue": "គ្រឿងបំពាក់"
  },
  {
    "key": "categories.jewelry.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ គ្រឿងបំពាក់",
    "defaultValue": "/images/pearl-necklace.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.fashion.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ សម្លៀកបំពាក់",
    "defaultValue": "សម្លៀកបំពាក់"
  },
  {
    "key": "categories.auto.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ សម្ភារៈឡាន និងម៉ូតូ",
    "defaultValue": "សម្ភារៈឡាន និងម៉ូតូ"
  },
  {
    "key": "categories.auto.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ សម្ភារៈឡាន និងម៉ូតូ",
    "defaultValue": "/images/bicycle-lamp.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.beauty.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ គ្រឿងសម្អាង",
    "defaultValue": "គ្រឿងសម្អាង"
  },
  {
    "key": "categories.beauty.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ គ្រឿងសម្អាង",
    "defaultValue": "/images/body-wash.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.food.name",
    "group": "categories",
    "label": "ប្រភេទទំនិញ៖ អាហារ",
    "defaultValue": "អាហារ"
  },
  {
    "key": "categories.food.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ អាហារ",
    "defaultValue": "/images/tamarind-drink.webp",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "addresses.province.0",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ភ្នំពេញ",
    "defaultValue": "ភ្នំពេញ"
  },
  {
    "key": "addresses.province.1",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ កណ្ដាល",
    "defaultValue": "កណ្ដាល"
  },
  {
    "key": "addresses.province.2",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ សៀមរាប",
    "defaultValue": "សៀមរាប"
  },
  {
    "key": "addresses.province.3",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ បាត់ដំបង",
    "defaultValue": "បាត់ដំបង"
  },
  {
    "key": "addresses.province.4",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ព្រះសីហនុ",
    "defaultValue": "ព្រះសីហនុ"
  },
  {
    "key": "addresses.province.5",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ កំពង់ចាម",
    "defaultValue": "កំពង់ចាម"
  },
  {
    "key": "addresses.province.6",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ កំពង់ស្ពឺ",
    "defaultValue": "កំពង់ស្ពឺ"
  },
  {
    "key": "addresses.province.7",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ កំពត",
    "defaultValue": "កំពត"
  },
  {
    "key": "addresses.province.8",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ កំពង់ធំ",
    "defaultValue": "កំពង់ធំ"
  },
  {
    "key": "addresses.province.9",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ តាកែវ",
    "defaultValue": "តាកែវ"
  },
  {
    "key": "addresses.province.10",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ បន្ទាយមានជ័យ",
    "defaultValue": "បន្ទាយមានជ័យ"
  },
  {
    "key": "addresses.province.11",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ កែប",
    "defaultValue": "កែប"
  },
  {
    "key": "addresses.province.12",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ កោះកុង",
    "defaultValue": "កោះកុង"
  },
  {
    "key": "addresses.province.13",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ កំពង់ឆ្នាំង",
    "defaultValue": "កំពង់ឆ្នាំង"
  },
  {
    "key": "addresses.province.14",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ក្រចេះ",
    "defaultValue": "ក្រចេះ"
  },
  {
    "key": "addresses.province.15",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ មណ្ឌលគិរី",
    "defaultValue": "មណ្ឌលគិរី"
  },
  {
    "key": "addresses.province.16",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ឧត្ដរមានជ័យ",
    "defaultValue": "ឧត្ដរមានជ័យ"
  },
  {
    "key": "addresses.province.17",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ប៉ៃលិន",
    "defaultValue": "ប៉ៃលិន"
  },
  {
    "key": "addresses.province.18",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ព្រះវិហារ",
    "defaultValue": "ព្រះវិហារ"
  },
  {
    "key": "addresses.province.19",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ព្រៃវែង",
    "defaultValue": "ព្រៃវែង"
  },
  {
    "key": "addresses.province.20",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ពោធិ៍សាត់",
    "defaultValue": "ពោធិ៍សាត់"
  },
  {
    "key": "addresses.province.21",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ រតនគិរី",
    "defaultValue": "រតនគិរី"
  },
  {
    "key": "addresses.province.22",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ស្ទឹងត្រែង",
    "defaultValue": "ស្ទឹងត្រែង"
  },
  {
    "key": "addresses.province.23",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ស្វាយរៀង",
    "defaultValue": "ស្វាយរៀង"
  },
  {
    "key": "addresses.province.24",
    "group": "addresses",
    "label": "ឈ្មោះខេត្ត៖ ត្បូងឃ្មុំ",
    "defaultValue": "ត្បូងឃ្មុំ"
  },
  {
    "key": "media.reference.navHome",
    "group": "media",
    "label": "រូបទំព័រដើមពេលជ្រើសរើស",
    "defaultValue": "/reference/navHome.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.navCategories",
    "group": "media",
    "label": "រូបប្រភេទទំនិញក្នុងម៉ឺនុយ",
    "defaultValue": "/reference/navCategories.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.navHistory",
    "group": "media",
    "label": "រូបប្រវត្តិក្នុងម៉ឺនុយ",
    "defaultValue": "/reference/navHistory.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.navCart",
    "group": "media",
    "label": "រូបកន្ត្រកក្នុងម៉ឺនុយ",
    "defaultValue": "/reference/navCart.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.navAccount",
    "group": "media",
    "label": "រូបគណនីក្នុងម៉ឺនុយ",
    "defaultValue": "/reference/navAccount.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.message",
    "group": "media",
    "label": "រូបសារនៅក្បាលទំព័រ",
    "defaultValue": "/reference/message.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.categoryMenu",
    "group": "media",
    "label": "រូបប៊ូតុងប្រភេទទាំងអស់",
    "defaultValue": "/reference/categoryMenu.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.phone",
    "group": "media",
    "label": "រូបទូរស័ព្ទទំនាក់ទំនង",
    "defaultValue": "/reference/phone.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.notice",
    "group": "media",
    "label": "រូបជូនដំណឹងទំព័រដើម",
    "defaultValue": "/reference/notice.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.add",
    "group": "media",
    "label": "រូបបន្ថែមទំនិញទៅកន្ត្រក",
    "defaultValue": "/reference/add.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.store",
    "group": "media",
    "label": "រូបហាងនៅទំព័រទំនិញ",
    "defaultValue": "/reference/store.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.service",
    "group": "media",
    "label": "រូបសេវានៅទំព័រទំនិញ",
    "defaultValue": "/reference/service.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.cart",
    "group": "media",
    "label": "រូបកន្ត្រកនៅទំព័រទំនិញ",
    "defaultValue": "/reference/cart.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.favorite",
    "group": "media",
    "label": "រូបរក្សាទុកទំនិញ",
    "defaultValue": "/reference/favorite.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.share",
    "group": "media",
    "label": "រូបចែករំលែកទំនិញ",
    "defaultValue": "/reference/share.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.right1",
    "group": "media",
    "label": "រូបព្រួញជ្រើសរើសទំនិញ",
    "defaultValue": "/reference/right1.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.location",
    "group": "media",
    "label": "រូបទីតាំងដឹកជញ្ជូន",
    "defaultValue": "/reference/location.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.right",
    "group": "media",
    "label": "រូបព្រួញមើលការវាយតម្លៃ",
    "defaultValue": "/reference/right.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.detailLeft",
    "group": "media",
    "label": "រូបតុបតែងព័ត៌មានលម្អិតខាងឆ្វេង",
    "defaultValue": "/reference/detailLeft.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.detailRight",
    "group": "media",
    "label": "រូបតុបតែងព័ត៌មានលម្អិតខាងស្តាំ",
    "defaultValue": "/reference/detailRight.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.emptyOrders",
    "group": "media",
    "label": "រូបមិនទាន់មានទិន្នន័យ",
    "defaultValue": "/reference/emptyOrders.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.storeLogo",
    "group": "media",
    "label": "រូបសញ្ញាហាង",
    "defaultValue": "/reference/storeLogo.jpg",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.socialTelegram",
    "group": "media",
    "label": "រូបឆាត Telegram",
    "defaultValue": "/reference/socialTelegram.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.socialMessenger",
    "group": "media",
    "label": "រូបឆាត Messenger",
    "defaultValue": "/reference/socialMessenger.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.socialTelegramGroup",
    "group": "media",
    "label": "រូបក្រុម Telegram",
    "defaultValue": "/reference/socialTelegramGroup.jpg",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.socialFacebookGroup",
    "group": "media",
    "label": "រូបក្រុម Facebook",
    "defaultValue": "/reference/socialFacebookGroup.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.socialFacebookPage",
    "group": "media",
    "label": "រូបផេក Facebook",
    "defaultValue": "/reference/socialFacebookPage.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.orderTutorial",
    "group": "media",
    "label": "រូបការណែនាំបញ្ជាទិញ",
    "defaultValue": "/reference/orderTutorial.webp",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.promoGift",
    "group": "media",
    "label": "បដាប្រម៉ូសិនខាងឆ្វេង",
    "defaultValue": "/images/banner-gift.webp",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.promoRewards",
    "group": "media",
    "label": "បដាប្រម៉ូសិនខាងស្តាំ",
    "defaultValue": "/images/banner-rewards.webp",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.emptyCart",
    "group": "media",
    "label": "រូបកន្ត្រកទទេ",
    "defaultValue": "/reference/emptyCart.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.navAccountActive",
    "group": "media",
    "label": "រូបគណនីពេលជ្រើសរើស",
    "defaultValue": "/reference/navAccountActive.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.accountSettings",
    "group": "media",
    "label": "រូបប៊ូតុងកំណត់គណនី",
    "defaultValue": "/reference/accountSettings.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.accountAvatar",
    "group": "media",
    "label": "រូបគណនី",
    "defaultValue": "/reference/accountAvatar.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.accountFavorite",
    "group": "media",
    "label": "រូបការរក្សាទុកគណនី",
    "defaultValue": "/reference/accountFavorite.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.navCartActive",
    "group": "media",
    "label": "រូបកន្ត្រកពេលជ្រើសរើស",
    "defaultValue": "/reference/navCartActive.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.accountMessage",
    "group": "media",
    "label": "រូបប៊ូតុងសារគណនី",
    "defaultValue": "/reference/accountMessage.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.navHomeInactive",
    "group": "media",
    "label": "រូបទំព័រដើម",
    "defaultValue": "/reference/navHomeInactive.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.accountHistory",
    "group": "media",
    "label": "រូបប្រវត្តិគណនី",
    "defaultValue": "/reference/accountHistory.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.accountBackground",
    "group": "media",
    "label": "ផ្ទៃខាងក្រោយទំព័រគណនី",
    "defaultValue": "/reference/accountBackground.png",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.speakerDetail3",
    "group": "media",
    "label": "រូបព័ត៌មានលម្អិតឧបករណ៍បំពងសំឡេង ៣",
    "defaultValue": "/reference/speakerDetail3.webp",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.speakerDetail1",
    "group": "media",
    "label": "រូបព័ត៌មានលម្អិតឧបករណ៍បំពងសំឡេង ១",
    "defaultValue": "/reference/speakerDetail1.webp",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "media.reference.speakerDetail2",
    "group": "media",
    "label": "រូបព័ត៌មានលម្អិតឧបករណ៍បំពងសំឡេង ២",
    "defaultValue": "/reference/speakerDetail2.webp",
    "kind": "image",
    "maxLength": 2000
  },
  {
    "key": "categories.shoes.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ ស្បែកជើង",
    "defaultValue": "",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "categories.fashion.image",
    "group": "categories",
    "label": "រូបភាពប្រភេទទំនិញ៖ សម្លៀកបំពាក់",
    "defaultValue": "",
    "kind": "image",
    "maxLength": 2000,
    "allowEmpty": true
  },
  {
    "key": "messages.api.storageUnavailable",
    "group": "messages",
    "label": "មិនទាន់មានមូលដ្ឋានទិន្នន័យ",
    "defaultValue": "Database is not ready. Please try again after the store deployment finishes.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.signInRequired",
    "group": "messages",
    "label": "សារតម្រូវឲ្យចូលគណនី",
    "defaultValue": "Please sign in to save your cart and place a test order.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.originMismatch",
    "group": "messages",
    "label": "សារផ្ទៀងផ្ទាត់ទម្រង់គេហទំព័រ",
    "defaultValue": "Please submit this form from the store website.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.jsonRequired",
    "group": "messages",
    "label": "ទម្រង់ទិន្នន័យមិនត្រឹមត្រូវ",
    "defaultValue": "Use JSON for this request.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.formTooLarge",
    "group": "messages",
    "label": "ទម្រង់ទិន្នន័យធំពេក",
    "defaultValue": "This form is too large.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.invalidJson",
    "group": "messages",
    "label": "ទិន្នន័យ JSON មិនត្រឹមត្រូវ",
    "defaultValue": "This form contains invalid JSON.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.objectRequired",
    "group": "messages",
    "label": "ទិន្នន័យទម្រង់ខុស",
    "defaultValue": "A JSON object is required.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.serverError",
    "group": "messages",
    "label": "សារកំហុសម៉ាស៊ីនមេ",
    "defaultValue": "Unable to save or load store data. Please try again.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.addressLimit",
    "group": "messages",
    "label": "កំណត់ចំនួនអាសយដ្ឋាន",
    "defaultValue": "Save up to 20 delivery addresses.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.duplicateAddress",
    "group": "messages",
    "label": "អាសយដ្ឋានមានលេខសម្គាល់ស្ទួន",
    "defaultValue": "Address IDs must be unique.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.favoriteLimit",
    "group": "messages",
    "label": "កំណត់ចំនួនទំនិញចូលចិត្ត",
    "defaultValue": "Save up to 200 favorite products.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.requestId",
    "group": "messages",
    "label": "លេខសម្គាល់សំណើមិនត្រឹមត្រូវ",
    "defaultValue": "Use a unique request ID of at least 8 characters.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.paymentUnavailable",
    "group": "messages",
    "label": "វិធីបង់ប្រាក់ដែលអាចប្រើបាន",
    "defaultValue": "Only test cash-on-delivery orders are available. No payment is collected.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.invalidCoupon",
    "group": "messages",
    "label": "រកមិនឃើញលេខគូប៉ុង",
    "defaultValue": "Coupon code was not found.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.stockChanged",
    "group": "messages",
    "label": "ស្តុកប្រែប្រួលនៅពេលបញ្ជាទិញ",
    "defaultValue": "Stock changed while checking out. Please review your cart and try again.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.orderLimit",
    "group": "messages",
    "label": "កំណត់ចំនួនមុខទំនិញ",
    "defaultValue": "Choose 1–50 products for your order.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.invalidItem",
    "group": "messages",
    "label": "ទំនិញក្នុងកន្ត្រកមិនត្រឹមត្រូវ",
    "defaultValue": "Invalid cart item.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.productUnavailable",
    "group": "messages",
    "label": "ទំនិញលែងមាន",
    "defaultValue": "One of these products is no longer available. Please update your cart.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.invalidVariant",
    "group": "messages",
    "label": "ជម្រើសទំនិញមិនត្រឹមត្រូវ",
    "defaultValue": "Choose an available product option.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.quantityLimit",
    "group": "messages",
    "label": "ចំនួនអតិបរមាក្នុងមួយជម្រើស",
    "defaultValue": "Maximum quantity is 99 per product option.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.deliveryRequired",
    "group": "messages",
    "label": "សារតម្រូវឲ្យបំពេញការដឹកជញ្ជូន",
    "defaultValue": "Please provide your delivery details.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.invalidPhone",
    "group": "messages",
    "label": "លេខទូរស័ព្ទមិនត្រឹមត្រូវ",
    "defaultValue": "Please enter a valid phone number.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.api.inactiveCoupon",
    "group": "messages",
    "label": "គូប៉ុងមិនសកម្ម",
    "defaultValue": "This coupon is not active.",
    "maxLength": 2000,
    "multiline": false
  },
  {
    "key": "messages.validation.stock",
    "group": "messages",
    "label": "សារចំនួនស្តុកដែលនៅសល់",
    "defaultValue": "{name}: only {count} available.",
    "maxLength": 2000
  },
  {
    "key": "messages.validation.couponMinimum",
    "group": "messages",
    "label": "សារកំណត់ទិញអប្បបរមា",
    "defaultValue": "This coupon requires a minimum order of {amount}.",
    "maxLength": 2000
  },
  {
    "key": "messages.validation.requiredText",
    "group": "messages",
    "label": "សារប្រភេទវាលអត្ថបទ",
    "defaultValue": "{field} must be text.",
    "maxLength": 2000
  },
  {
    "key": "messages.validation.textLength",
    "group": "messages",
    "label": "សារប្រវែងអត្ថបទ",
    "defaultValue": "{field} must contain {min}–{max} characters.",
    "maxLength": 2000
  },
  {
    "key": "messages.validation.integerRange",
    "group": "messages",
    "label": "សារចំនួនដែលអនុញ្ញាត",
    "defaultValue": "{field} must be a whole number between {min} and {max}.",
    "maxLength": 2000
  },
  {
    "key": "messages.validation.moneyRange",
    "group": "messages",
    "label": "សារតម្លៃដែលអនុញ្ញាត",
    "defaultValue": "{field} must be between $0 and $100,000.",
    "maxLength": 2000
  },
  {
    "key": "messages.validation.moneyPrecision",
    "group": "messages",
    "label": "សារខ្ទង់ទសភាគតម្លៃ",
    "defaultValue": "{field} can have at most two decimal places.",
    "maxLength": 2000
  },
  {
    "key": "messages.validation.networkError",
    "group": "messages",
    "label": "សារមិនអាចភ្ជាប់ទៅហាង",
    "defaultValue": "មិនអាចភ្ជាប់ហាងបាន។ សូមពិនិត្យអ៊ីនធឺណិត ហើយសាកម្ដងទៀត។",
    "maxLength": 2000
  },
  {
    "key": "messages.field.0",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Name",
    "defaultValue": "Name",
    "maxLength": 100
  },
  {
    "key": "messages.field.1",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Phone",
    "defaultValue": "Phone",
    "maxLength": 100
  },
  {
    "key": "messages.field.2",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Delivery address",
    "defaultValue": "Delivery address",
    "maxLength": 100
  },
  {
    "key": "messages.field.3",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ City / province",
    "defaultValue": "City / province",
    "maxLength": 100
  },
  {
    "key": "messages.field.4",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Delivery note",
    "defaultValue": "Delivery note",
    "maxLength": 100
  },
  {
    "key": "messages.field.5",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Address ID",
    "defaultValue": "Address ID",
    "maxLength": 100
  },
  {
    "key": "messages.field.6",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Product ID",
    "defaultValue": "Product ID",
    "maxLength": 100
  },
  {
    "key": "messages.field.7",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Quantity",
    "defaultValue": "Quantity",
    "maxLength": 100
  },
  {
    "key": "messages.field.8",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Variant",
    "defaultValue": "Variant",
    "maxLength": 100
  },
  {
    "key": "messages.field.9",
    "group": "messages",
    "label": "ឈ្មោះវាលក្នុងសារកំហុស៖ Amount",
    "defaultValue": "Amount",
    "maxLength": 100
  }
];

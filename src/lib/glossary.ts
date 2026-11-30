// Economics ke basic terms. Tooltips (ⓘ) aur /learn page dono yahin se padhte hain.
export interface GlossaryEntry {
  term: string
  short: string // tooltip ke liye 1-2 line
  long: string // Learn page ke liye
}

export const GLOSSARY = {
  gdp: {
    term: 'GDP (Gross Domestic Product)',
    short: 'Ek saal me desh ke andar bani saari final cheezon aur services ki kul keemat.',
    long: 'Desh ki economy ka size. Jaise ek dukaan ki saal bhar ki total bikri. Isse economy kitni badi hai aur kitni tezi se badh rahi hai, dono pata chalta hai.',
  },
  gva: {
    term: 'GVA (Gross Value Added)',
    short: 'Kisi sector ne jo asli value jodi: uski bikri minus kachche maal ki lagat.',
    long: 'GDP = GVA + product taxes − subsidies. GVA sector ke hisaab se dikhata hai ki kaun kitna yogdaan de raha hai (agriculture, manufacturing, services...). Jaise parathe wala: bikri ₹100, aata-aloo ₹40 to usne ₹60 ki value jodi.',
  },
  current: {
    term: 'Current price',
    short: 'Us saal ke bhaav par value. Isme mehngai bhi shamil hoti hai.',
    long: 'Nominal value. Samosa ₹5 se ₹15 ho gaya to current price me value teen guna dikhegi, chahe bike utne hi samose.',
  },
  constant: {
    term: 'Constant price',
    short: 'Base year ke bhaav par value. Mehngai hatane ke baad ki asli growth.',
    long: 'Real value. Sab saalon ko ek hi purane (base year ke) bhaav par naapte hain, taaki sirf maatra ka badlav dikhe. GDP growth hamesha constant price se dekhte hain.',
  },
  baseYear: {
    term: 'Base year',
    short: 'Wo saal jiske bhaav constant price ke liye standard maane jaate hain (2011-12 ya 2022-23).',
    long: 'Hisaab ka reference saal. India ne base year 2011-12 se 2022-23 kiya hai, isliye data me dono series milti hain. Dono ko mila ke compare karna galat hoga.',
  },
  fiscalYear: {
    term: 'Fiscal year (FY)',
    short: 'India me April se March tak. FY 2022-23 = Apr 2022 se Mar 2023.',
    long: 'Quarters: Q1 = Apr–Jun, Q2 = Jul–Sep, Q3 = Oct–Dec, Q4 = Jan–Mar.',
  },
  yoy: {
    term: 'YoY (Year on Year)',
    short: 'Pichle saal ke muqable % badlav.',
    long: 'Saal-dar-saal growth. Seasonality hat jati hai kyunki hum same period ko compare karte hain.',
  },
  growthRate: {
    term: 'GDP growth rate',
    short: 'Real GDP (constant price) pichle saal se kitne % badhi.',
    long: 'Negative growth = economy sikudi (jaise FY2020-21 me pandemic ki wajah se).',
  },
  lakhCrore: {
    term: 'Lakh crore (₹ L Cr)',
    short: '1 lakh crore = 1,00,000 crore = 10 trillion rupaye (10¹²).',
    long: 'India me bade numbers lakh aur crore me likhte hain. Data ₹ Crore me hai, charts me padhne me aasan banane ke liye lakh crore dikhaya hai.',
  },
  pfce: {
    term: 'PFCE',
    short: 'Private Final Consumption Expenditure: ghar-parivaron ka khana, kapde, kiraya, sab kharch.',
    long: 'India ke GDP ka sabse bada hissa (lagbhag 55-60%). Isse demand ka andaza lagta hai.',
  },
  gfce: {
    term: 'GFCE',
    short: 'Government Final Consumption Expenditure: sarkar ka tankhwah aur services par kharch.',
    long: 'Sarkar ka rozmarra kharch (investment alag hai).',
  },
  gfcf: {
    term: 'GFCF',
    short: 'Gross Fixed Capital Formation: factory, sadak, machine jaise investment par kharch.',
    long: 'Economy ki aage ki capacity banata hai. Ise investment ka sabse achha sanket maana jaata hai.',
  },
  expenditure: {
    term: 'Expenditure approach',
    short: 'GDP = C + I + G + (X − M): consumption + investment + sarkari kharch + (exports − imports).',
    long: 'GDP ko naapne ke teen tareeke hain: production (GVA), expenditure aur income. Yahan expenditure wala dikhaya hai.',
  },
  tradeBalance: {
    term: 'Trade balance',
    short: 'Exports minus imports. Negative ho to imports zyada (trade deficit).',
    long: 'India aam taur par deficit me rehta hai (tel aur electronics ke imports ki wajah se).',
  },
  seasonality: {
    term: 'Seasonality',
    short: 'Har saal dohrane wala pattern, jaise festive quarter me zyada activity.',
    long: 'Prophet jaise models trend aur seasonality alag karte hain. Yahan simple tareeka: quarter ÷ saal ka average.',
  },
  forecast: {
    term: 'Prophet forecast',
    short: 'Pichle data ke trend aur seasonality se aage ke quarters ka andaza.',
    long: 'Meta ka open-source time-series model. Ye trend + seasonality + noise me data ko todta hai. Andaza hai, guarantee nahi.',
  },
  confidence: {
    term: 'Confidence band',
    short: 'Forecast ki range: asli value isi band ke andar aane ki sambhavna zyada hai.',
    long: 'Mausam vibhag "30°C" nahi, "28 se 32°C" bolta hai. Band jitni chaudi, andaza utna anishchit.',
  },
  backtest: {
    term: 'Backtest',
    short: 'Ek saal chhupa ke predict karo, phir asli se milao. Model ki report card.',
    long: 'Time series me hamesha past se train aur future par test karte hain. Shuffle karna cheating hai.',
  },
  mape: {
    term: 'MAPE',
    short: 'Mean Absolute Percentage Error: model ka average galti % me.',
    long: '3% se kam ho to smooth data (GDP) ke liye achha maana jata hai.',
  },
  mae: {
    term: 'MAE / RMSE',
    short: 'Average galti (₹ me). RMSE bade errors ko zyada saza deta hai.',
    long: 'MAE = |asli − andaza| ka average. RMSE = errors ke square ke average ka root.',
  },
  anomaly: {
    term: 'Anomaly',
    short: 'Aisi value jo apni series ke baaki points se bahut alag hai. Galti ya asli jhatka, review karna padta hai.',
    long: 'Hum IQR rule use karte hain: Q1 − 1.5×IQR se neeche ya Q3 + 1.5×IQR se upar. Flag hoti hain, delete nahi.',
  },
  provenance: {
    term: 'Data provenance',
    short: 'Har number ka source: kaun si file (hash), kab ingest hui.',
    long: 'Data quality aur auditing ke liye zaroori. Har row apne ingestion run se judi hai.',
  },
} satisfies Record<string, GlossaryEntry>

export type GlossaryKey = keyof typeof GLOSSARY

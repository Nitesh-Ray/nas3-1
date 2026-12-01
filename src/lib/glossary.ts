// Basic economics terms. Tooltips (ⓘ) and the /learn page both read from here.
export interface GlossaryEntry {
  term: string
  short: string // 1-2 lines, for tooltips
  long: string // for the Learn page
}

export const GLOSSARY = {
  gdp: {
    term: 'GDP (Gross Domestic Product)',
    short: 'The total value of all final goods and services produced inside a country in one year.',
    long: 'The size of the economy. Think of it as the total yearly sales of a giant shop. It tells you how big the economy is and how fast it is growing.',
  },
  gva: {
    term: 'GVA (Gross Value Added)',
    short: 'The real value a sector adds: its output minus the cost of raw materials it used.',
    long: 'GDP = GVA + product taxes − subsidies. GVA shows how much each sector contributes (agriculture, manufacturing, services...). Example: a paratha seller sells ₹100 worth and spends ₹40 on flour and potatoes, so the value added is ₹60.',
  },
  current: {
    term: 'Current price',
    short: 'Value at the prices of that year, so it includes inflation.',
    long: 'Nominal value. If a samosa goes from ₹5 to ₹15, value at current prices triples even if the same number of samosas were sold.',
  },
  constant: {
    term: 'Constant price',
    short: 'Value at base-year prices: real growth with inflation removed.',
    long: 'Real value. Every year is measured at the same old (base year) prices, so only the change in quantity shows. GDP growth is always read at constant prices.',
  },
  baseYear: {
    term: 'Base year',
    short: 'The reference year whose prices are used for constant-price figures (2011-12 or 2022-23).',
    long: 'India has moved its base year from 2011-12 to 2022-23, so the data holds both series. Mixing the two in one comparison would be wrong.',
  },
  fiscalYear: {
    term: 'Fiscal year (FY)',
    short: 'In India it runs April to March. FY 2022-23 = April 2022 to March 2023.',
    long: 'Quarters: Q1 = Apr–Jun, Q2 = Jul–Sep, Q3 = Oct–Dec, Q4 = Jan–Mar.',
  },
  yoy: {
    term: 'YoY (Year on Year)',
    short: 'Percentage change compared with the previous year.',
    long: 'Year-over-year growth. Seasonality drops out because the same period is compared.',
  },
  growthRate: {
    term: 'GDP growth rate',
    short: 'How much real GDP (constant price) grew versus the previous year, in %.',
    long: 'Negative growth means the economy shrank (as in FY2020-21 because of the pandemic).',
  },
  lakhCrore: {
    term: 'Lakh crore (₹ L Cr)',
    short: '1 lakh crore = 1,00,000 crore = 10 trillion rupees (10¹²).',
    long: 'India writes big numbers in lakhs and crores. The data is in ₹ crore; charts show lakh crore to keep numbers readable.',
  },
  pfce: {
    term: 'PFCE',
    short: 'Private Final Consumption Expenditure: what households spend on food, clothes, rent and more.',
    long: 'The largest part of India\'s GDP (roughly 55-60%). A good gauge of demand.',
  },
  gfce: {
    term: 'GFCE',
    short: 'Government Final Consumption Expenditure: government spending on salaries and services.',
    long: 'The government\'s day-to-day spending (investment is counted separately).',
  },
  gfcf: {
    term: 'GFCF',
    short: 'Gross Fixed Capital Formation: spending on factories, roads, machines and other investment.',
    long: 'Builds the economy\'s future capacity. It is the best single signal of investment.',
  },
  expenditure: {
    term: 'Expenditure approach',
    short: 'GDP = C + I + G + (X − M): consumption + investment + government spending + (exports − imports).',
    long: 'GDP can be measured three ways: production (GVA), expenditure and income. This dashboard shows the expenditure approach.',
  },
  tradeBalance: {
    term: 'Trade balance',
    short: 'Exports minus imports. Negative means imports are higher (a trade deficit).',
    long: 'India usually runs a deficit, largely because of oil and electronics imports.',
  },
  seasonality: {
    term: 'Seasonality',
    short: 'A pattern that repeats every year, such as higher activity in the festive quarter.',
    long: 'Models like Prophet separate trend from seasonality. Here we use a simple method: quarter ÷ yearly average.',
  },
  forecast: {
    term: 'Prophet forecast',
    short: 'An estimate of upcoming quarters based on past trend and seasonality.',
    long: 'An open-source time-series model from Meta. It splits data into trend + seasonality + noise. It is an estimate, not a guarantee.',
  },
  confidence: {
    term: 'Confidence band',
    short: 'The forecast range: the real value is most likely to land inside this band.',
    long: 'A weather office says "28 to 32°C", not just "30°C". The wider the band, the less certain the estimate.',
  },
  backtest: {
    term: 'Backtest',
    short: 'Hide one year, predict it, then compare with reality. The model\'s report card.',
    long: 'With time series you always train on the past and test on the future. Shuffling the data would be cheating.',
  },
  mape: {
    term: 'MAPE',
    short: 'Mean Absolute Percentage Error: the model\'s average miss, in %.',
    long: 'Under 3% is generally considered good for smooth data such as GDP.',
  },
  mae: {
    term: 'MAE / RMSE',
    short: 'Average miss in rupees. RMSE punishes big misses more.',
    long: 'MAE = average of |actual − predicted|. RMSE = square root of the average squared error.',
  },
  anomaly: {
    term: 'Anomaly',
    short: 'A value far from the rest of its series. It could be an error or a real shock, so it needs review.',
    long: 'We use the IQR rule: below Q1 − 1.5×IQR or above Q3 + 1.5×IQR. Rows are flagged, never deleted.',
  },
  provenance: {
    term: 'Data provenance',
    short: 'The source of every number: which file (hash) and when it was ingested.',
    long: 'Essential for data quality and auditing. Every row is linked to the ingestion run that loaded it.',
  },
} satisfies Record<string, GlossaryEntry>

export type GlossaryKey = keyof typeof GLOSSARY

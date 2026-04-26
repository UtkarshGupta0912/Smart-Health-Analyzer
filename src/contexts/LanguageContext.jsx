import { createContext, useContext, useState } from 'react'

const T = {
  en: {
    appName:'Smart Health Analyzer', tagline:'AI-Powered Health Intelligence',
    login:'Login', signup:'Sign Up', logout:'Logout',
    email:'Email Address', password:'Password', name:'Full Name',
    dashboard:'Dashboard', uploadReport:'Upload Report',
    familyMembers:'Family Members', chatbot:'Health Assistant',
    recentReports:'Recent Reports', healthSummary:'Health Summary',
    addMember:'Add Member', selectMember:'Select Family Member',
    uploadFile:'Drop your medical report here',
    analyzing:'Analyzing your report…', analysisComplete:'Analysis Complete',
    abnormalValues:'Abnormal Values', normalValues:'Normal Values',
    homeRemedies:'Home Remedies (Gharelu Upchar)', lifestyleAdvice:'Lifestyle Advice',
    disclaimer:'This is not a substitute for professional medical advice. Always consult a qualified doctor.',
    askHealth:'Ask me about your health…', noReports:'No reports uploaded yet',
    orContinueWith:'or continue with', signInGoogle:'Continue with Google',
    bloodPressure:'Blood Pressure', bloodSugar:'Blood Sugar', cholesterol:'Cholesterol',
    normal:'Normal', high:'High', low:'Low',
    relation:'Relation', age:'Age', gender:'Gender',
    male:'Male', female:'Female', other:'Other',
    father:'Father', mother:'Mother', spouse:'Spouse', child:'Child', sibling:'Sibling', self:'Self',
  },
  hi: {
    appName:'स्मार्ट हेल्थ एनालाइज़र', tagline:'AI-संचालित स्वास्थ्य विश्लेषण',
    login:'लॉगिन', signup:'साइन अप', logout:'लॉगआउट',
    email:'ईमेल पता', password:'पासवर्ड', name:'पूरा नाम',
    dashboard:'डैशबोर्ड', uploadReport:'रिपोर्ट अपलोड करें',
    familyMembers:'परिवार के सदस्य', chatbot:'स्वास्थ्य सहायक',
    recentReports:'हाल की रिपोर्ट', healthSummary:'स्वास्थ्य सारांश',
    addMember:'सदस्य जोड़ें', selectMember:'परिवार का सदस्य चुनें',
    uploadFile:'मेडिकल रिपोर्ट यहाँ डालें',
    analyzing:'विश्लेषण हो रहा है…', analysisComplete:'विश्लेषण पूर्ण',
    abnormalValues:'असामान्य मूल्य', normalValues:'सामान्य मूल्य',
    homeRemedies:'घरेलू उपचार', lifestyleAdvice:'जीवनशैली सलाह',
    disclaimer:'यह पेशेवर चिकित्सा सलाह का विकल्प नहीं है। हमेशा किसी योग्य डॉक्टर से परामर्श लें।',
    askHealth:'अपने स्वास्थ्य के बारे में पूछें…', noReports:'अभी तक कोई रिपोर्ट नहीं',
    orContinueWith:'या इसके साथ', signInGoogle:'Google से जारी रखें',
    bloodPressure:'रक्तचाप', bloodSugar:'रक्त शर्करा', cholesterol:'कोलेस्ट्रॉल',
    normal:'सामान्य', high:'उच्च', low:'निम्न',
    relation:'संबंध', age:'आयु', gender:'लिंग',
    male:'पुरुष', female:'महिला', other:'अन्य',
    father:'पिता', mother:'माँ', spouse:'जीवनसाथी', child:'बच्चा', sibling:'भाई/बहन', self:'स्वयं',
  }
}

const LangContext = createContext(null)
export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('sha-lang') || 'en')
  const t = k => T[lang][k] || T.en[k] || k
  const toggleLang = () => { const n = lang === 'en' ? 'hi' : 'en'; setLang(n); localStorage.setItem('sha-lang', n) }
  return <LangContext.Provider value={{ lang, t, toggleLang }}>{children}</LangContext.Provider>
}
export const useLang = () => useContext(LangContext)

import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Language } from '@/types';
import { Globe } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const languages: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिंदी (Hindi)' },
  { value: 'bn', label: 'বাংলা (Bengali)' },
  { value: 'te', label: 'తెలుగు (Telugu)' },
  { value: 'mr', label: 'मराठी (Marathi)' },
  { value: 'ta', label: 'தமிழ் (Tamil)' },
  { value: 'ur', label: 'اردو (Urdu)' },
  { value: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { value: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { value: 'or', label: 'ଓଡ଼ିଆ (Odia)' },
  { value: 'ml', label: 'മലയാളം (Malayalam)' },
  { value: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { value: 'as', label: 'অসমীয়া (Assamese)' },
  { value: 'mai', label: 'मैथिली (Maithili)' },
  { value: 'sat', label: 'ᱥᱟᱱᱛᱟᱲᱤ (Santali)' },
  { value: 'ks', label: 'कॉशुर (Kashmiri)' },
  { value: 'ne', label: 'नेपाली (Nepali)' },
  { value: 'sd', label: 'सिंधी (Sindhi)' },
  { value: 'kok', label: 'कोंकणी (Konkani)' },
  { value: 'doi', label: 'डोगरी (Dogri)' },
  { value: 'mni', label: 'মৈতৈ (Manipuri)' },
  { value: 'bho', label: 'भोजपुरी (Bhojpuri)' },
  { value: 'sa', label: 'संस्कृतम् (Sanskrit)' },
];

const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage();

  return (
    <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
      <SelectTrigger className="w-[175px] glass border-border/80 text-foreground">
        <Globe className="h-4 w-4 mr-1.5 text-primary shrink-0" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {languages.map(l => (
          <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default LanguageToggle;

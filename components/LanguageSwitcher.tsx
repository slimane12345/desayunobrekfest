import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export const LanguageSwitcher = () => {
    const { i18n } = useTranslation();

    const languages = [
        { code: 'fr', name: 'Français', flag: '🇫🇷' },
        { code: 'ar', name: 'العربية', flag: '🇲🇦' },
        { code: 'en', name: 'English', flag: '🇬🇧' }
    ];

    const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

    const changeLang = (code: string) => {
        i18n.changeLanguage(code);
    };

    return (
        <div className="relative group">
            <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-stone-200 hover:border-primary transition-colors">
                <span className="text-lg">{currentLang.flag}</span>
                <Globe size={16} className="text-stone-500" />
            </button>

            <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-lg border border-stone-200 overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 min-w-[150px]">
                {languages.map((lang) => (
                    <button
                        key={lang.code}
                        onClick={() => changeLang(lang.code)}
                        className={`w-full flex items-center gap-3 px-4 py-2 hover:bg-stone-50 transition-colors ${i18n.language === lang.code ? 'bg-primary/10 text-primary font-medium' : 'text-stone-700'
                            }`}
                    >
                        <span className="text-lg">{lang.flag}</span>
                        <span className="text-sm">{lang.name}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

const hi = (text: string) => ({ text, lang: "hi-IN" });

export const goodOptions = [
  {
    ipa: "/əˈnʌnðuː/",
    nativeScript: hi("अनन्दु"),
    altScript: { text: "അനന്ദു", lang: "ml-IN" },
    respelling: "a-none-dhoo",
    note: "the last part starts like the th in 'this'; stress the middle part",
  },
  { ipa: "/əˈnʌnɖuː/", nativeScript: hi("अनण्डु"), altScript: null, respelling: "a-none-doo", note: "hard d as in 'do'" },
  { ipa: "/ˈɑːnənðuː/", nativeScript: hi("आनन्दु"), altScript: null, respelling: "aa-nun-dhoo", note: "long first vowel" },
  { ipa: "/əˈnʌnθuː/", nativeScript: hi("अनन्थु"), altScript: null, respelling: "a-none-thoo", note: "th as in 'think'" },
];

export const latinOption = {
  ipa: "/ʃɪˈvɔːn/",
  nativeScript: null,
  altScript: null,
  respelling: "shi-vawn",
  note: "stress the second part",
};

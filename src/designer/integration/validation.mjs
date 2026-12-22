// Validation messages are separate from field labels, e.g. "role" and "name".
const hints = {
  en:'Check the JSON file|Add at least one tile|Each section needs a tile|Choose different devices|Select a JSON file',
  de:'JSON-Datei prüfen|Mindestens eine Kachel hinzufügen|Jede Gruppe braucht eine Kachel|Verschiedene Geräte auswählen|JSON-Datei auswählen',
  pl:'Sprawdź plik JSON|Dodaj co najmniej jeden kafelek|Każda grupa wymaga kafelka|Wybierz różne urządzenia|Wybierz plik JSON',
  fr:'Vérifiez le fichier JSON|Ajoutez au moins une tuile|Chaque section doit contenir une tuile|Choisissez des appareils différents|Sélectionnez un fichier JSON',
  es:'Comprueba el archivo JSON|Añade al menos una tarjeta|Cada sección necesita una tarjeta|Elige dispositivos distintos|Selecciona un archivo JSON',
  it:'Verifica il file JSON|Aggiungi almeno un riquadro|Ogni sezione richiede un riquadro|Scegli dispositivi diversi|Seleziona un file JSON',
  pt:'Verifique o ficheiro JSON|Adicione pelo menos um mosaico|Cada secção requer um mosaico|Escolha dispositivos diferentes|Selecione um ficheiro JSON',
  nl:'Controleer het JSON-bestand|Voeg minstens één tegel toe|Elke sectie heeft een tegel nodig|Kies verschillende apparaten|Kies een JSON-bestand',
  sv:'Kontrollera JSON-filen|Lägg till minst en ruta|Varje avsnitt behöver en ruta|Välj olika enheter|Välj en JSON-fil',
  da:'Kontrollér JSON-filen|Tilføj mindst én flise|Hvert afsnit kræver en flise|Vælg forskellige enheder|Vælg en JSON-fil',
  cs:'Zkontrolujte soubor JSON|Přidejte alespoň jednu dlaždici|Každá sekce vyžaduje dlaždici|Vyberte různá zařízení|Vyberte soubor JSON',
  sk:'Skontrolujte súbor JSON|Pridajte aspoň jednu dlaždicu|Každá sekcia potrebuje dlaždicu|Vyberte rôzne zariadenia|Vyberte súbor JSON',
  ro:'Verifică fișierul JSON|Adaugă cel puțin o dală|Fiecare secțiune necesită o dală|Alege dispozitive diferite|Alege un fișier JSON',
  hu:'Ellenőrizd a JSON-fájlt|Adj hozzá legalább egy csempét|Minden szakaszhoz kell egy csempe|Válassz különböző eszközöket|Válassz JSON-fájlt',
  bg:'Проверете JSON файла|Добавете поне една плочка|Всеки раздел изисква плочка|Изберете различни устройства|Изберете JSON файл',
  el:'Ελέγξτε το αρχείο JSON|Προσθέστε τουλάχιστον ένα πλακίδιο|Κάθε ενότητα χρειάζεται ένα πλακίδιο|Επιλέξτε διαφορετικές συσκευές|Επιλέξτε αρχείο JSON',
  ru:'Проверьте файл JSON|Добавьте хотя бы одну плитку|В каждом разделе нужна плитка|Выберите разные устройства|Выберите файл JSON',
  uk:'Перевірте файл JSON|Додайте хоча б одну плитку|Кожен розділ потребує плитки|Виберіть різні пристрої|Виберіть файл JSON',
  th:'ตรวจสอบไฟล์ JSON|เพิ่มอย่างน้อยหนึ่งไทล์|แต่ละส่วนต้องมีไทล์|เลือกอุปกรณ์ต่างกัน|เลือกไฟล์ JSON'
}
export function validation(lang,t) {
  const [json,empty,section,devices,file] = (hints[lang] || hints.en).split('|')
  const messages = {empty,inputs:empty,layout:section,section,duplicateEntity:devices,collision:devices,
    file:file+' (.json)',encoding:json+' · UTF-8',size:json+' · ≤ 32 KiB',name:t('name')+' · 1–80',
    tabName:t('name')+' · 1–24',full:t('templates')+' · '+t('fullLibrary'),
    collectionSize:t('templates')+' · ≤ 128 KiB',order:t('unsupported')+' · 116',
    requiredMissing:t('required')+' · '+t('select'),confirmSkip:t('select')+' / '+t('skip')}
  for(const key of ['json','shape','duplicate','depth','format','type','field','version','icon','hero',
    'input','reference','role','count','items','binding','special','normalizationLoss'])
    messages[key]=json+' · '+t('unsupported')+' (v1)'
  return messages
}

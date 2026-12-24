import {validation} from './validation.mjs'
import {translations} from '../community/words.mjs'
const keys='templates new fromTab fromTile import export role hero acceptOmissions localDetails unsupported mapping required optional skipped unassigned skip full locked localOnly createdLocally visibilityError undo mainLight comfort entity'.split(' ')
const rows={
en:'My templates|New tab template|From tab|From tile|Import|Export|Role|Banner|Accept omissions|Local details omitted|Unsupported content|Assign devices|Required|Optional|Skipped|Unassigned|Skip|No free tab|Managed by admin|This saves a local tab. Check synchronization separately.|Tab created locally|Check visibility|Undo|Main light|Comfort|Tile',
de:'Meine Vorlagen|Neue Tab-Vorlage|Aus Tab|Aus Kachel|Importieren|Exportieren|Rolle|Titelbild|Auslassungen akzeptieren|Lokale Angaben entfallen|Nicht unterstützte Inhalte|Geräte zuordnen|Pflicht|Optional|Übersprungen|Nicht zugeordnet|Überspringen|Kein freier Tab|Vom Admin verwaltet|Der Tab wird lokal gespeichert. Synchronisierung separat prüfen.|Tab lokal erstellt|Sichtbarkeit prüfen|Rückgängig|Hauptlicht|Komfort|Kachel',
pl:'Moje szablony|Nowy szablon zakładki|Z zakładki|Z kafelka|Importuj|Eksportuj|Rola|Baner|Akceptuję pominięcia|Pominięto dane lokalne|Nieobsługiwana zawartość|Przypisz urządzenia|Wymagane|Opcjonalne|Pominięto|Nie przypisano|Pomiń|Brak wolnej zakładki|Zarządza administrator|Zapis lokalny. Sprawdź synchronizację osobno.|Utworzono zakładkę lokalnie|Sprawdź widoczność|Cofnij|Główne światło|Komfort|Kafelek',
fr:'Mes modèles|Nouveau modèle d’onglet|Depuis un onglet|Depuis une tuile|Importer|Exporter|Rôle|Bannière|Accepter les omissions|Détails locaux omis|Contenu non pris en charge|Associer les appareils|Obligatoire|Facultatif|Ignoré|Non associé|Ignorer|Aucun onglet libre|Géré par l’administrateur|Enregistrement local. Vérifiez la synchronisation.|Onglet créé localement|Vérifier la visibilité|Annuler la création|Éclairage principal|Confort|Tuile',
es:'Mis plantillas|Nueva plantilla de pestaña|Desde pestaña|Desde tarjeta|Importar|Exportar|Función|Portada|Aceptar omisiones|Datos locales omitidos|Contenido no compatible|Asignar dispositivos|Obligatorio|Opcional|Omitido|Sin asignar|Omitir|Sin pestañas libres|Control del administrador|Guardado local. Comprueba la sincronización.|Pestaña creada localmente|Comprobar visibilidad|Deshacer|Luz principal|Confort|Tarjeta',
it:'I miei modelli|Nuovo modello di scheda|Da scheda|Da riquadro|Importa|Esporta|Ruolo|Copertina|Accetta omissioni|Dati locali omessi|Contenuto non supportato|Associa dispositivi|Obbligatorio|Facoltativo|Saltato|Non assegnato|Salta|Nessuna scheda libera|Gestito dall’amministratore|Salvataggio locale. Verifica la sincronizzazione.|Scheda creata localmente|Verifica visibilità|Annulla creazione|Luce principale|Comfort|Riquadro',
pt:'Meus modelos|Novo modelo de separador|Do separador|Do mosaico|Importar|Exportar|Função|Capa|Aceitar omissões|Dados locais omitidos|Conteúdo não suportado|Associar dispositivos|Obrigatório|Opcional|Ignorado|Não atribuído|Ignorar|Sem separadores livres|Gerido pelo administrador|Gravação local. Verifique a sincronização.|Separador criado localmente|Verificar visibilidade|Desfazer|Luz principal|Conforto|Bloco',
nl:'Mijn sjablonen|Nieuw tabbladsjabloon|Van tabblad|Van tegel|Importeren|Exporteren|Rol|Banner|Weglatingen accepteren|Lokale details weggelaten|Niet ondersteunde inhoud|Apparaten koppelen|Verplicht|Optioneel|Overgeslagen|Niet gekoppeld|Overslaan|Geen vrij tabblad|Beheerd door beheerder|Lokaal opgeslagen. Controleer de synchronisatie.|Tabblad lokaal gemaakt|Zichtbaarheid controleren|Ongedaan maken|Hoofdlicht|Comfort|Tegel',
sv:'Mina mallar|Ny flikmall|Från flik|Från ruta|Importera|Exportera|Roll|Sidhuvud|Godkänn utelämnanden|Lokala uppgifter utelämnas|Innehåll utan stöd|Koppla enheter|Obligatorisk|Valfri|Överhoppad|Ej tilldelad|Hoppa över|Ingen ledig flik|Hanteras av administratör|Sparas lokalt. Kontrollera synkroniseringen.|Flik skapad lokalt|Kontrollera synlighet|Ångra|Huvudljus|Komfort|Ruta',
da:'Mine skabeloner|Ny faneskabelon|Fra fane|Fra felt|Importér|Eksportér|Rolle|Banner|Acceptér udeladelser|Lokale data udelades|Indhold understøttes ikke|Tilknyt enheder|Påkrævet|Valgfri|Sprunget over|Ikke tildelt|Spring over|Ingen ledig fane|Styres af administrator|Gemmes lokalt. Kontrollér synkronisering.|Fane oprettet lokalt|Kontrollér synlighed|Fortryd|Hovedlys|Komfort|Felt',
cs:'Moje šablony|Nová šablona záložky|Ze záložky|Z dlaždice|Importovat|Exportovat|Role|Záhlaví|Přijmout vynechání|Místní údaje vynechány|Nepodporovaný obsah|Přiřadit zařízení|Povinné|Volitelné|Přeskočeno|Nepřiřazeno|Přeskočit|Žádná volná záložka|Spravuje správce|Místní uložení. Ověřte synchronizaci.|Záložka vytvořena místně|Ověřit viditelnost|Vrátit zpět|Hlavní světlo|Komfort|Dlaždice',
sk:'Moje šablóny|Nová šablóna záložky|Zo záložky|Z dlaždice|Importovať|Exportovať|Rola|Hlavička|Prijať vynechania|Miestne údaje vynechané|Nepodporovaný obsah|Priradiť zariadenia|Povinné|Voliteľné|Preskočené|Nepriradené|Preskočiť|Žiadna voľná záložka|Spravuje správca|Miestne uloženie. Overte synchronizáciu.|Záložka vytvorená miestne|Overiť viditeľnosť|Späť|Hlavné svetlo|Komfort|Dlaždica',
ro:'Șabloanele mele|Șablon nou de filă|Din filă|Din placă|Importă|Exportă|Rol|Antet|Accept omisiunile|Date locale omise|Conținut neacceptat|Asociază dispozitive|Obligatoriu|Opțional|Omis|Neatribuit|Omite|Nicio filă liberă|Gestionat de administrator|Salvare locală. Verifică sincronizarea.|Filă creată local|Verifică vizibilitatea|Anulează crearea|Lumina principală|Confort|Card',
hu:'Saját sablonok|Új lapsablon|Lapból|Csempéből|Importálás|Exportálás|Szerep|Fejléc|Kihagyások elfogadása|Helyi adatok kihagyva|Nem támogatott tartalom|Eszközök hozzárendelése|Kötelező|Választható|Kihagyva|Nincs hozzárendelve|Kihagyás|Nincs szabad lap|A rendszergazda kezeli|Helyi mentés. Ellenőrizze a szinkronizálást.|Lap helyben létrehozva|Láthatóság ellenőrzése|Visszavonás|Fő világítás|Kényelem|Csempe',
bg:'Моите шаблони|Нов шаблон за раздел|От раздел|От плочка|Импортиране|Експортиране|Роля|Заглавка|Приемам пропуските|Местните данни са пропуснати|Неподдържано съдържание|Свързване на устройства|Задължително|По избор|Пропуснато|Не е зададено|Пропусни|Няма свободен раздел|Управлява се от администратор|Локален запис. Проверете синхронизацията.|Разделът е създаден локално|Проверете видимостта|Отмени|Основна светлина|Комфорт|Плочка',
el:'Τα πρότυπά μου|Νέο πρότυπο καρτέλας|Από καρτέλα|Από πλακίδιο|Εισαγωγή|Εξαγωγή|Ρόλος|Κεφαλίδα|Αποδοχή παραλείψεων|Παράλειψη τοπικών στοιχείων|Μη υποστηριζόμενο περιεχόμενο|Αντιστοίχιση συσκευών|Υποχρεωτικό|Προαιρετικό|Παραλείφθηκε|Χωρίς αντιστοίχιση|Παράλειψη|Δεν υπάρχει ελεύθερη καρτέλα|Έλεγχος διαχειριστή|Τοπική αποθήκευση. Ελέγξτε τον συγχρονισμό.|Η καρτέλα δημιουργήθηκε τοπικά|Έλεγχος ορατότητας|Αναίρεση|Κύριο φως|Άνεση|Πλακίδιο',
ru:'Мои шаблоны|Новый шаблон вкладки|Из вкладки|Из плитки|Импорт|Экспорт|Роль|Обложка|Принять пропуски|Локальные данные исключены|Неподдерживаемое содержимое|Назначить устройства|Обязательно|Необязательно|Пропущено|Не назначено|Пропустить|Нет свободных вкладок|Управляет администратор|Локальное сохранение. Проверьте синхронизацию.|Вкладка создана локально|Проверить видимость|Отменить|Основной свет|Комфорт|Плитка',
uk:'Мої шаблони|Новий шаблон вкладки|З вкладки|З плитки|Імпорт|Експорт|Роль|Обкладинка|Прийняти пропуски|Локальні дані пропущено|Непідтримуваний вміст|Призначити пристрої|Обов’язково|Необов’язково|Пропущено|Не призначено|Пропустити|Немає вільних вкладок|Керує адміністратор|Локальне збереження. Перевірте синхронізацію.|Вкладку створено локально|Перевірити видимість|Скасувати|Основне світло|Комфорт|Плитка',
th:'แม่แบบของฉัน|แม่แบบแท็บใหม่|จากแท็บ|จากไทล์|นำเข้า|ส่งออก|บทบาท|ภาพปก|ยอมรับการละเว้น|ละเว้นข้อมูลภายในเครื่อง|เนื้อหาที่ไม่รองรับ|จับคู่อุปกรณ์|จำเป็น|ไม่บังคับ|ข้ามแล้ว|ยังไม่กำหนด|ข้าม|ไม่มีแท็บว่าง|จัดการโดยผู้ดูแลระบบ|บันทึกในเครื่อง โปรดตรวจสอบการซิงค์|สร้างแท็บในเครื่องแล้ว|ตรวจสอบการมองเห็น|เลิกทำ|ไฟหลัก|ความสบาย|ไทล์'
}
const importActions = {
  en:['Open file','Check pasted text','Save as a local copy'],
  de:['Datei öffnen','Eingefügten Text prüfen','Als lokale Kopie speichern'],
  pl:['Otwórz plik','Sprawdź wklejony tekst','Zapisz jako kopię lokalną'],
  fr:['Ouvrir le fichier','Vérifier le texte collé','Enregistrer une copie locale'],
  es:['Abrir archivo','Comprobar el texto pegado','Guardar una copia local'],
  it:['Apri file','Verifica il testo incollato','Salva una copia locale'],
  pt:['Abrir ficheiro','Verificar o texto colado','Guardar uma cópia local'],
  nl:['Bestand openen','Geplakte tekst controleren','Lokale kopie opslaan'],
  sv:['Öppna fil','Kontrollera inklistrad text','Spara en lokal kopia'],
  da:['Åbn fil','Kontrollér indsat tekst','Gem en lokal kopi'],
  cs:['Otevřít soubor','Zkontrolovat vložený text','Uložit místní kopii'],
  sk:['Otvoriť súbor','Skontrolovať vložený text','Uložiť lokálnu kópiu'],
  ro:['Deschide fișierul','Verifică textul lipit','Salvează o copie locală'],
  hu:['Fájl megnyitása','Beillesztett szöveg ellenőrzése','Helyi másolat mentése'],
  bg:['Отваряне на файл','Проверка на поставения текст','Запазване на локално копие'],
  el:['Άνοιγμα αρχείου','Έλεγχος επικολλημένου κειμένου','Αποθήκευση τοπικού αντιγράφου'],
  ru:['Открыть файл','Проверить вставленный текст','Сохранить локальную копию'],
  uk:['Відкрити файл','Перевірити вставлений текст','Зберегти локальну копію'],
  th:['เปิดไฟล์','ตรวจสอบข้อความที่วาง','บันทึกสำเนาในอุปกรณ์']
}
export const native={edit:'Edytuj',copy:'Kopiuj',save:'Zapisz',up:'W górę',down:'W dół',back:'Wstecz',saved:'Zapisano',customise:'Dostosuj',overview:'Przegląd',hidden:'Ukryte',icon:'Ikona',name:'Nazwa',select:'Wybierz',offline:'Brak połączenia',rooms:'Pokoje',temperature:'Temperatura',humidity:'Wilgotność',motion:'Ruch',lighting:'Światła',media:'Multimedia',none:'Brak',unstyle:'Usuń wygląd szablonu'}
export const locales=Object.keys(rows)
const libraryNames={"en":"Templates","de":"Vorlagen","pl":"Szablony","fr":"Modèles","es":"Plantillas","it":"Modelli","pt":"Modelos","nl":"Sjablonen","sv":"Mallar","da":"Skabeloner","cs":"Šablony","sk":"Šablóny","ro":"Șabloane","hu":"Sablonok","bg":"Шаблони","el":"Πρότυπα","ru":"Шаблоны","uk":"Шаблони","th":"แม่แบบ"}
export function labels(lang,T) {
  const [openFile,checkText,saveCopy]=importActions[lang]||importActions.en
  const values=(rows[lang]||rows.en).split('|')
  if(values.length!==keys.length || values.some(x=>!x.trim()))throw Error('Incomplete template language')
  const base=translations(lang)
  const text=Object.fromEntries(keys.map((k,i)=>[k,values[i]]))
  for(const [k,v] of Object.entries(native))text[k]=T(v)
  Object.assign(text,{library:libraryNames[lang]||libraryNames.en,delete:base('remove'),confirmDelete:base('remove')+'?',use:base('apply'),creator:text.templates,
    openFile,checkText,saveCopy,review:lang==='en'?'Review':base('preview'),player:base('media_player'),
    unreadable:text.unassigned,appearance:text.hero+' / '+text.icon,noSupportedTiles:text.unsupported,
    'mdi:sofa':'🛋 MDI',sofa:'🛋',spark:'✦',tv:'TV',plug:'🔌',json:'JSON',
    'add-section':'+ '+base('section'),'add-entity':'+ '+text.entity,'add-media':'+ '+text.media,
    slotConflict:base('conflict'),staleSelection:base('conflict'),changed:base('conflict'),context:base('conflict')})
  const label=k=>Object.hasOwn(text,k)?text[k]:base(k)||base('failure')
  const errors=validation(lang,k=>k==='fullLibrary'?base('full'):label(k))
  return k=>k.startsWith('error.') ? errors[k.slice(6)] || label(k.slice(6)) : label(k)
}

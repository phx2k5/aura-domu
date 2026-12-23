// Actions shared by the library and the local editor.
const rows = {
  en:'Edit in Designer|Use as a tab|Only the device layout is applied. Colours and images stay in Designer.|No saved templates yet.|Download JSON|Discover|Blank form|Saved in this browser only. Export a file to keep or share it.',
  de:'Im Designer bearbeiten|Als Tab verwenden|Nur die Geräteanordnung wird übernommen. Farben und Bilder bleiben im Designer.|Du hast noch keine Vorlagen gespeichert.|JSON herunterladen|Entdecken|Leeres Formular|Nur in diesem Browser gespeichert. Als Datei exportieren, um sie zu sichern oder weiterzugeben.',
  pl:'Edytuj w projektancie|Użyj jako zakładki|Tylko układ urządzeń. Kolory i obrazy pozostają w projektancie.|Brak zapisanych szablonów.|Pobierz JSON|Odkrywaj|Pusty formularz|Zapisane tylko w tej przeglądarce. Wyeksportuj plik, aby je zachować lub udostępnić.',
  fr:'Modifier dans le Designer|Utiliser comme onglet|Seule la disposition est reprise. Couleurs et images restent dans le Designer.|Aucun modèle enregistré.|Télécharger le JSON|Découvrir|Formulaire vide|Enregistrés uniquement dans ce navigateur. Exportez un fichier pour les conserver ou les partager.',
  es:'Editar en Designer|Usar como pestaña|Solo se aplica la distribución. Los colores y las imágenes quedan en Designer.|No hay plantillas guardadas.|Descargar JSON|Descubrir|Formulario vacío|Guardadas solo en este navegador. Exporta un archivo para conservarlas o compartirlas.',
  it:'Modifica in Designer|Usa come scheda|Solo la disposizione viene applicata. Colori e immagini restano in Designer.|Nessun modello salvato.|Scarica JSON|Scopri|Modulo vuoto|Salvati solo in questo browser. Esporta un file per conservarli o condividerli.',
  pt:'Editar no Designer|Usar como separador|Apenas a disposição é aplicada. Cores e imagens ficam no Designer.|Nenhum modelo guardado.|Transferir JSON|Descobrir|Formulário vazio|Guardados apenas neste navegador. Exporte um ficheiro para os conservar ou partilhar.',
  nl:'Bewerken in Designer|Als tabblad gebruiken|Alleen de indeling wordt toegepast. Kleuren en afbeeldingen blijven in Designer.|Nog geen opgeslagen sjablonen.|JSON downloaden|Ontdekken|Leeg formulier|Alleen in deze browser opgeslagen. Exporteer een bestand om ze te bewaren of te delen.',
  sv:'Redigera i Designer|Använd som flik|Bara layouten används. Färger och bilder stannar i Designer.|Inga sparade mallar.|Hämta JSON|Upptäck|Tomt formulär|Sparas bara i den här webbläsaren. Exportera en fil för att behålla eller dela dem.',
  da:'Rediger i Designer|Brug som fane|Kun layoutet bruges. Farver og billeder bliver i Designer.|Ingen gemte skabeloner.|Hent JSON|Opdag|Tom formular|Gemmes kun i denne browser. Eksportér en fil for at bevare eller dele dem.',
  cs:'Upravit v Designeru|Použít jako záložku|Použije se pouze rozložení. Barvy a obrázky zůstanou v Designeru.|Žádné uložené šablony.|Stáhnout JSON|Objevovat|Prázdný formulář|Uloženo jen v tomto prohlížeči. Pro zálohu nebo sdílení exportujte soubor.',
  sk:'Upraviť v Designeri|Použiť ako záložku|Použije sa iba rozloženie. Farby a obrázky zostanú v Designeri.|Žiadne uložené šablóny.|Stiahnuť JSON|Objavovať|Prázdny formulár|Uložené len v tomto prehliadači. Na zálohu alebo zdieľanie exportujte súbor.',
  ro:'Editează în Designer|Folosește ca filă|Se aplică doar aranjarea. Culorile și imaginile rămân în Designer.|Nu ai șabloane salvate.|Descarcă JSON|Descoperă|Formular gol|Salvate doar în acest browser. Exportă un fișier pentru a le păstra sau distribui.',
  hu:'Szerkesztés a Designerben|Használat lapként|Csak az elrendezés kerül át. A színek és képek a Designerben maradnak.|Nincsenek mentett sablonok.|JSON letöltése|Felfedezés|Üres űrlap|Csak ebben a böngészőben mentve. Megőrzéshez vagy megosztáshoz exportáld fájlba.',
  bg:'Редактиране в Designer|Използване като раздел|Прилага се само подредбата. Цветовете и изображенията остават в Designer.|Няма запазени шаблони.|Изтегляне на JSON|Разгледайте|Празен формуляр|Запазени само в този браузър. Експортирайте файл, за да ги съхраните или споделите.',
  el:'Επεξεργασία στο Designer|Χρήση ως καρτέλα|Εφαρμόζεται μόνο η διάταξη. Τα χρώματα και οι εικόνες παραμένουν στο Designer.|Δεν υπάρχουν αποθηκευμένα πρότυπα.|Λήψη JSON|Ανακαλύψτε|Κενή φόρμα|Αποθηκεύονται μόνο σε αυτό το πρόγραμμα περιήγησης. Εξαγάγετε αρχείο για να τα κρατήσετε ή να τα μοιραστείτε.',
  ru:'Изменить в Designer|Использовать как вкладку|Применяется только раскладка. Цвета и изображения остаются в Designer.|Нет сохранённых шаблонов.|Скачать JSON|Обзор|Пустая форма|Сохранены только в этом браузере. Экспортируйте файл, чтобы сохранить их или поделиться.',
  uk:'Змінити в Designer|Використати як вкладку|Застосовується лише розміщення. Кольори й зображення залишаються в Designer.|Немає збережених шаблонів.|Завантажити JSON|Огляд|Порожня форма|Збережено лише в цьому браузері. Експортуйте файл, щоб зберегти їх або поділитися.',
  th:'แก้ไขใน Designer|ใช้เป็นแท็บ|ใช้เฉพาะการจัดวางอุปกรณ์ สีและภาพยังอยู่ใน Designer|ยังไม่มีแม่แบบที่บันทึกไว้|ดาวน์โหลด JSON|สำรวจ|แบบฟอร์มเปล่า|บันทึกไว้ในเบราว์เซอร์นี้เท่านั้น ส่งออกเป็นไฟล์เพื่อเก็บไว้หรือแบ่งปัน'
};
// The template server. {host} stands for its address.
const server = {
  en:'More from aura-domu.org|Show templates|This contacts {host}. The server sees your IP address and the address of your Home Assistant. Your devices and settings are not sent.|Official|Colours only|Arrangement only',
  de:'Mehr von aura-domu.org|Vorlagen anzeigen|Dabei wird {host} aufgerufen. Der Server sieht deine IP-Adresse und die Adresse deines Home Assistant. Geräte und Einstellungen werden nicht übertragen.|Offiziell|Nur Farben|Nur Anordnung',
  pl:'Więcej z aura-domu.org|Pokaż szablony|Nastąpi połączenie z {host}. Serwer zobaczy Twój adres IP i adres Twojego Home Assistanta. Urządzenia i ustawienia nie są wysyłane.|Oficjalne|Tylko kolory|Tylko układ',
  fr:'Plus sur aura-domu.org|Afficher les modèles|Cette action contacte {host}. Le serveur voit votre adresse IP et l’adresse de votre Home Assistant. Vos appareils et réglages ne sont pas envoyés.|Officiel|Couleurs seulement|Disposition seulement',
  es:'Más en aura-domu.org|Mostrar plantillas|Se conecta con {host}. El servidor ve tu dirección IP y la dirección de tu Home Assistant. Tus dispositivos y ajustes no se envían.|Oficial|Solo colores|Solo distribución',
  it:'Altro da aura-domu.org|Mostra modelli|Contatta {host}. Il server vede il tuo indirizzo IP e l’indirizzo del tuo Home Assistant. Dispositivi e impostazioni non vengono inviati.|Ufficiale|Solo colori|Solo disposizione',
  pt:'Mais em aura-domu.org|Mostrar modelos|Contacta {host}. O servidor vê o seu endereço IP e o endereço do seu Home Assistant. Dispositivos e definições não são enviados.|Oficial|Apenas cores|Apenas disposição',
  nl:'Meer van aura-domu.org|Sjablonen tonen|Dit maakt verbinding met {host}. De server ziet je IP-adres en het adres van je Home Assistant. Apparaten en instellingen worden niet verzonden.|Officieel|Alleen kleuren|Alleen indeling',
  sv:'Mer från aura-domu.org|Visa mallar|Detta kontaktar {host}. Servern ser din IP-adress och adressen till din Home Assistant. Enheter och inställningar skickas inte.|Officiell|Endast färger|Endast layout',
  da:'Mere fra aura-domu.org|Vis skabeloner|Dette kontakter {host}. Serveren ser din IP-adresse og adressen på din Home Assistant. Enheder og indstillinger sendes ikke.|Officiel|Kun farver|Kun layout',
  cs:'Více z aura-domu.org|Zobrazit šablony|Dojde ke spojení s {host}. Server uvidí vaši IP adresu a adresu vašeho Home Assistanta. Zařízení a nastavení se neodesílají.|Oficiální|Pouze barvy|Pouze rozložení',
  sk:'Viac z aura-domu.org|Zobraziť šablóny|Nadviaže sa spojenie s {host}. Server uvidí vašu IP adresu a adresu vášho Home Assistanta. Zariadenia a nastavenia sa neodosielajú.|Oficiálne|Iba farby|Iba rozloženie',
  ro:'Mai multe de la aura-domu.org|Arată șabloanele|Se contactează {host}. Serverul vede adresa ta IP și adresa Home Assistant. Dispozitivele și setările nu sunt trimise.|Oficial|Doar culori|Doar aranjare',
  hu:'Továbbiak az aura-domu.org oldalról|Sablonok megjelenítése|Ez kapcsolatba lép ezzel: {host}. A szerver látja az IP-címedet és a Home Assistant címét. Az eszközöket és beállításokat nem küldjük el.|Hivatalos|Csak színek|Csak elrendezés',
  bg:'Още от aura-domu.org|Показване на шаблоните|Осъществява се връзка с {host}. Сървърът вижда вашия IP адрес и адреса на вашия Home Assistant. Устройствата и настройките не се изпращат.|Официален|Само цветове|Само подредба',
  el:'Περισσότερα από το aura-domu.org|Εμφάνιση προτύπων|Γίνεται σύνδεση με {host}. Ο διακομιστής βλέπει τη διεύθυνση IP σας και τη διεύθυνση του Home Assistant. Συσκευές και ρυθμίσεις δεν αποστέλλονται.|Επίσημο|Μόνο χρώματα|Μόνο διάταξη',
  ru:'Ещё с aura-domu.org|Показать шаблоны|Будет выполнен запрос к {host}. Сервер увидит ваш IP-адрес и адрес вашего Home Assistant. Устройства и настройки не передаются.|Официальный|Только цвета|Только раскладка',
  uk:'Більше з aura-domu.org|Показати шаблони|Буде виконано запит до {host}. Сервер побачить вашу IP-адресу та адресу вашого Home Assistant. Пристрої й налаштування не передаються.|Офіційний|Лише кольори|Лише розміщення',
  th:'เพิ่มเติมจาก aura-domu.org|แสดงแม่แบบ|จะเชื่อมต่อกับ {host} เซิร์ฟเวอร์จะเห็นที่อยู่ IP ของคุณและที่อยู่ของ Home Assistant อุปกรณ์และการตั้งค่าจะไม่ถูกส่ง|ทางการ|สีเท่านั้น|การจัดวางเท่านั้น',
};
export function libraryWords(lang) {
  const [editDesign,tabOnly,tabNote,empty,download,discover,form,stored] = (rows[lang] || rows.en).split('|');
  const [online,load,contact,official,themeOnly,layoutOnly] = (server[lang] || server.en).split('|');
  return {editDesign,tabOnly,tabNote,empty,download,discover,form,stored,online,load,contact,official,themeOnly,layoutOnly};
}

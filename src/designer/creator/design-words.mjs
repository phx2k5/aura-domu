const keys = ('simple advanced compare reset redo surface accent opacity board ' +
  'layout device auto phone tablet desktop wall move resize duplicate group ' +
  'wider narrower taller shorter resetSize cancelled limit hint ' +
  'unsaved discard keepEditing contrast fixContrast').split(' ');
const rows = {
  en:'Simple|Advanced|Compare|Reset|Redo|Background|Accent|Opacity|Board|' +
    'Layout|Device|Automatic|Phone|Tablet|Desktop|Wall display|Move|Resize|Duplicate|Group|Wider|Narrower|Taller|Shorter|Reset size|Cancelled|No further change possible|Drag the handles or use the arrow keys. Shift and arrow keys change the size. Escape cancels dragging.|' +
    'Unsaved changes|Discard|Keep editing|Contrast too low|Use readable colours',
  de:'Einfach|Erweitert|Vergleichen|Zurücksetzen|Wiederholen|Hintergrund|Akzent|Deckkraft|Board|' +
    'Layout|Gerät|Automatisch|Smartphone|Tablet|Desktop|Wanddisplay|Verschieben|Größe ändern|Duplizieren|Gruppe|Breiter|Schmaler|Höher|Niedriger|Größe zurücksetzen|Abgebrochen|Keine weitere Änderung möglich|An den Griffen ziehen oder die Pfeiltasten verwenden. Umschalt und Pfeiltasten ändern die Größe. Escape bricht das Ziehen ab.|' +
    'Ungespeicherte Änderungen|Verwerfen|Weiter bearbeiten|Zu wenig Kontrast|Lesbare Farben verwenden',
  pl:'Prosty|Zaawansowany|Porównaj|Resetuj|Ponów|Tło|Akcent|Krycie|Tablica|' +
    'Układ|Urządzenie|Automatycznie|Telefon|Tablet|Komputer|Ekran ścienny|Przenieś|Zmień rozmiar|Duplikuj|Grupa|Szerzej|Węziej|Wyżej|Niżej|Przywróć rozmiar|Anulowano|Dalsza zmiana nie jest możliwa|Przeciągnij uchwyty lub użyj strzałek. Shift i strzałki zmieniają rozmiar. Escape anuluje przeciąganie.|' +
    'Niezapisane zmiany|Odrzuć|Edytuj dalej|Zbyt niski kontrast|Użyj czytelnych kolorów',
  fr:'Simple|Avancé|Comparer|Réinitialiser|Rétablir|Arrière-plan|Accent|Opacité|Tableau|' +
    'Disposition|Appareil|Automatique|Téléphone|Tablette|Ordinateur|Écran mural|Déplacer|Redimensionner|Dupliquer|Groupe|Plus large|Plus étroit|Plus haut|Moins haut|Réinitialiser la taille|Annulé|Aucune autre modification possible|Faites glisser les poignées ou utilisez les flèches. Maj et les flèches modifient la taille. Échap annule le glissement.|' +
    'Modifications non enregistrées|Abandonner|Continuer|Contraste insuffisant|Utiliser des couleurs lisibles',
  es:'Sencillo|Avanzado|Comparar|Restablecer|Rehacer|Fondo|Acento|Opacidad|Panel|' +
    'Diseño|Dispositivo|Automático|Teléfono|Tableta|Ordenador|Pantalla de pared|Mover|Cambiar tamaño|Duplicar|Grupo|Más ancho|Más estrecho|Más alto|Más bajo|Restablecer tamaño|Cancelado|No se puede cambiar más|Arrastra los controles o usa las flechas. Mayús y las flechas cambian el tamaño. Escape cancela el arrastre.|' +
    'Cambios sin guardar|Descartar|Seguir editando|Contraste insuficiente|Usar colores legibles',
  it:'Semplice|Avanzato|Confronta|Ripristina|Ripeti|Sfondo|Accento|Opacità|Pannello|' +
    'Disposizione|Dispositivo|Automatico|Telefono|Tablet|Computer|Schermo a parete|Sposta|Ridimensiona|Duplica|Gruppo|Più largo|Più stretto|Più alto|Più basso|Ripristina dimensione|Annullato|Nessun’altra modifica possibile|Trascina le maniglie o usa le frecce. Maiusc e le frecce cambiano la dimensione. Esc annulla il trascinamento.|' +
    'Modifiche non salvate|Scarta|Continua a modificare|Contrasto insufficiente|Usa colori leggibili',
  pt:'Simples|Avançado|Comparar|Repor|Refazer|Fundo|Destaque|Opacidade|Painel|' +
    'Disposição|Dispositivo|Automático|Telemóvel|Tablet|Computador|Ecrã de parede|Mover|Redimensionar|Duplicar|Grupo|Mais largo|Mais estreito|Mais alto|Mais baixo|Repor tamanho|Cancelado|Não é possível alterar mais|Arraste as pegas ou use as setas. Shift e as setas alteram o tamanho. Escape cancela o arrasto.|' +
    'Alterações não guardadas|Descartar|Continuar a editar|Contraste insuficiente|Usar cores legíveis',
  nl:'Eenvoudig|Geavanceerd|Vergelijken|Herstellen|Opnieuw|Achtergrond|Accent|Dekking|Bord|' +
    'Indeling|Apparaat|Automatisch|Telefoon|Tablet|Computer|Wandscherm|Verplaatsen|Formaat wijzigen|Dupliceren|Groep|Breder|Smaller|Hoger|Lager|Formaat herstellen|Geannuleerd|Verder wijzigen is niet mogelijk|Sleep de grepen of gebruik de pijltoetsen. Shift en pijltoetsen wijzigen het formaat. Escape annuleert het slepen.|' +
    'Niet-opgeslagen wijzigingen|Verwerpen|Verder bewerken|Te weinig contrast|Leesbare kleuren gebruiken',
  sv:'Enkel|Avancerad|Jämför|Återställ|Gör om|Bakgrund|Accent|Opacitet|Tavla|' +
    'Layout|Enhet|Automatiskt|Telefon|Surfplatta|Dator|Väggskärm|Flytta|Ändra storlek|Duplicera|Grupp|Bredare|Smalare|Högre|Lägre|Återställ storlek|Avbrutet|Kan inte ändras mer|Dra i handtagen eller använd piltangenterna. Skift och piltangenter ändrar storleken. Escape avbryter dragningen.|' +
    'Osparade ändringar|Kasta|Fortsätt redigera|För låg kontrast|Använd läsbara färger',
  da:'Enkel|Avanceret|Sammenlign|Nulstil|Gentag|Baggrund|Accent|Opacitet|Tavle|' +
    'Layout|Enhed|Automatisk|Telefon|Tablet|Computer|Vægskærm|Flyt|Skift størrelse|Dupliker|Gruppe|Bredere|Smallere|Højere|Lavere|Nulstil størrelse|Annulleret|Kan ikke ændres mere|Træk i håndtagene, eller brug piletasterne. Skift og piletaster ændrer størrelsen. Escape annullerer trækket.|' +
    'Ikke-gemte ændringer|Kassér|Fortsæt redigering|For lav kontrast|Brug læsbare farver',
  cs:'Jednoduchý|Pokročilý|Porovnat|Obnovit|Znovu|Pozadí|Zvýraznění|Krytí|Panel|' +
    'Rozložení|Zařízení|Automaticky|Telefon|Tablet|Počítač|Nástěnný displej|Přesunout|Změnit velikost|Duplikovat|Skupina|Širší|Užší|Vyšší|Nižší|Obnovit velikost|Zrušeno|Další změna není možná|Táhněte za úchyty nebo použijte šipky. Shift a šipky mění velikost. Escape zruší přetahování.|' +
    'Neuložené změny|Zahodit|Pokračovat v úpravách|Příliš nízký kontrast|Použít čitelné barvy',
  sk:'Jednoduchý|Pokročilý|Porovnať|Obnoviť|Znova|Pozadie|Zvýraznenie|Krytie|Panel|' +
    'Rozloženie|Zariadenie|Automaticky|Telefón|Tablet|Počítač|Nástenný displej|Presunúť|Zmeniť veľkosť|Duplikovať|Skupina|Širšie|Užšie|Vyššie|Nižšie|Obnoviť veľkosť|Zrušené|Ďalšia zmena nie je možná|Potiahnite úchytky alebo použite šípky. Shift a šípky menia veľkosť. Escape zruší presúvanie.|' +
    'Neuložené zmeny|Zahodiť|Pokračovať v úpravách|Príliš nízky kontrast|Použiť čitateľné farby',
  ro:'Simplu|Avansat|Compară|Resetează|Refă|Fundal|Accent|Opacitate|Panou|' +
    'Aspect|Dispozitiv|Automat|Telefon|Tabletă|Computer|Ecran de perete|Mută|Redimensionează|Duplică|Grup|Mai lat|Mai îngust|Mai înalt|Mai scund|Resetează dimensiunea|Anulat|Nu se mai poate modifica|Trage de mânere sau folosește săgețile. Shift și săgețile schimbă dimensiunea. Escape anulează tragerea.|' +
    'Modificări nesalvate|Renunță|Continuă editarea|Contrast prea mic|Folosește culori lizibile',
  hu:'Egyszerű|Haladó|Összehasonlítás|Alaphelyzet|Újra|Háttér|Kiemelés|Fedettség|Panel|' +
    'Elrendezés|Eszköz|Automatikus|Telefon|Táblagép|Számítógép|Fali kijelző|Áthelyezés|Átméretezés|Kettőzés|Csoport|Szélesebb|Keskenyebb|Magasabb|Alacsonyabb|Méret visszaállítása|Megszakítva|További módosítás nem lehetséges|Húzza a fogantyúkat, vagy használja a nyílbillentyűket. A Shift és a nyilak a méretet módosítják. Az Escape megszakítja a húzást.|' +
    'Nem mentett módosítások|Elvetés|Szerkesztés folytatása|Túl alacsony kontraszt|Olvasható színek használata',
  bg:'Опростен|Разширен|Сравни|Нулирай|Повтори|Фон|Акцент|Непрозрачност|Табло|' +
    'Оформление|Устройство|Автоматично|Телефон|Таблет|Компютър|Стенен екран|Преместване|Промяна на размера|Дублиране|Група|По-широко|По-тясно|По-високо|По-ниско|Нулиране на размера|Отменено|Няма възможност за още промени|Плъзнете дръжките или използвайте стрелките. Shift и стрелките променят размера. Escape отменя плъзгането.|' +
    'Незапазени промени|Отхвърляне|Продължаване на редактирането|Твърде нисък контраст|Използване на четливи цветове',
  el:'Απλή|Σύνθετη|Σύγκριση|Επαναφορά|Επανάληψη|Φόντο|Έμφαση|Αδιαφάνεια|Πίνακας|' +
    'Διάταξη|Συσκευή|Αυτόματα|Τηλέφωνο|Τάμπλετ|Υπολογιστής|Οθόνη τοίχου|Μετακίνηση|Αλλαγή μεγέθους|Δημιουργία αντιγράφου|Ομάδα|Πιο φαρδύ|Πιο στενό|Πιο ψηλό|Πιο χαμηλό|Επαναφορά μεγέθους|Ακυρώθηκε|Δεν είναι δυνατή άλλη αλλαγή|Σύρετε τις λαβές ή χρησιμοποιήστε τα βέλη. Shift και βέλη αλλάζουν το μέγεθος. Το Escape ακυρώνει τη μεταφορά.|' +
    'Μη αποθηκευμένες αλλαγές|Απόρριψη|Συνέχεια επεξεργασίας|Πολύ χαμηλή αντίθεση|Χρήση ευανάγνωστων χρωμάτων',
  ru:'Простой|Расширенный|Сравнить|Сбросить|Повторить|Фон|Акцент|Непрозрачность|Панель|' +
    'Макет|Устройство|Автоматически|Телефон|Планшет|Компьютер|Настенный экран|Переместить|Изменить размер|Дублировать|Группа|Шире|Уже|Выше|Ниже|Сбросить размер|Отменено|Дальнейшее изменение невозможно|Перетащите маркеры или используйте стрелки. Shift и стрелки меняют размер. Escape отменяет перетаскивание.|' +
    'Несохранённые изменения|Не сохранять|Продолжить редактирование|Недостаточный контраст|Использовать читаемые цвета',
  uk:'Простий|Розширений|Порівняти|Скинути|Повторити|Тло|Акцент|Непрозорість|Панель|' +
    'Макет|Пристрій|Автоматично|Телефон|Планшет|Комп’ютер|Настінний екран|Перемістити|Змінити розмір|Дублювати|Група|Ширше|Вужче|Вище|Нижче|Скинути розмір|Скасовано|Подальша зміна неможлива|Перетягніть маркери або використовуйте стрілки. Shift і стрілки змінюють розмір. Escape скасовує перетягування.|' +
    'Незбережені зміни|Відхилити|Продовжити редагування|Недостатній контраст|Використати читабельні кольори',
  th:'แบบง่าย|ขั้นสูง|เปรียบเทียบ|รีเซ็ต|ทำซ้ำ|พื้นหลัง|สีเน้น|ความทึบ|บอร์ด|' +
    'เลย์เอาต์|อุปกรณ์|อัตโนมัติ|โทรศัพท์|แท็บเล็ต|เดสก์ท็อป|จอติดผนัง|ย้าย|ปรับขนาด|ทำสำเนา|กลุ่ม|กว้างขึ้น|แคบลง|สูงขึ้น|เตี้ยลง|รีเซ็ตขนาด|ยกเลิกแล้ว|เปลี่ยนเพิ่มไม่ได้แล้ว|ลากที่จับหรือใช้ปุ่มลูกศร กด Shift กับลูกศรเพื่อปรับขนาด กด Escape เพื่อยกเลิกการลาก|' +
    'มีการเปลี่ยนแปลงที่ยังไม่บันทึก|ทิ้ง|แก้ไขต่อ|คอนทราสต์ต่ำเกินไป|ใช้สีที่อ่านง่าย'
};
export {rows as designRows};
export function designWords(lang, fallback) {
  const values = (rows[lang] || rows.en).split('|');
  return key => keys.includes(key) ? values[keys.indexOf(key)] : fallback(key);
}

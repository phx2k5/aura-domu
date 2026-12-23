// Actions shared by the library and the local editor.
const rows = {
  en:'Edit in Designer|Use as a tab|Only the device layout is applied. Colours and images stay in Designer.|No saved templates yet.|Download JSON',
  de:'Im Designer bearbeiten|Als Tab verwenden|Nur die Geräteanordnung wird übernommen. Farben und Bilder bleiben im Designer.|Du hast noch keine Vorlagen gespeichert.|JSON herunterladen',
  pl:'Edytuj w projektancie|Użyj jako zakładki|Tylko układ urządzeń. Kolory i obrazy pozostają w projektancie.|Brak zapisanych szablonów.|Pobierz JSON',
  fr:'Modifier dans le Designer|Utiliser comme onglet|Seule la disposition est reprise. Couleurs et images restent dans le Designer.|Aucun modèle enregistré.|Télécharger le JSON',
  es:'Editar en Designer|Usar como pestaña|Solo se aplica la distribución. Los colores y las imágenes quedan en Designer.|No hay plantillas guardadas.|Descargar JSON',
  it:'Modifica in Designer|Usa come scheda|Solo la disposizione viene applicata. Colori e immagini restano in Designer.|Nessun modello salvato.|Scarica JSON',
  pt:'Editar no Designer|Usar como aba|Apenas a disposição é aplicada. Cores e imagens ficam no Designer.|Nenhum modelo guardado.|Transferir JSON',
  nl:'Bewerken in Designer|Als tabblad gebruiken|Alleen de indeling wordt toegepast. Kleuren en afbeeldingen blijven in Designer.|Nog geen opgeslagen sjablonen.|JSON downloaden',
  sv:'Redigera i Designer|Använd som flik|Bara layouten används. Färger och bilder stannar i Designer.|Inga sparade mallar.|Hämta JSON',
  da:'Rediger i Designer|Brug som fane|Kun layoutet bruges. Farver og billeder bliver i Designer.|Ingen gemte skabeloner.|Hent JSON',
  cs:'Upravit v Designeru|Použít jako záložku|Použije se pouze rozložení. Barvy a obrázky zůstanou v Designeru.|Žádné uložené šablony.|Stáhnout JSON',
  sk:'Upraviť v Designeri|Použiť ako kartu|Použije sa iba rozloženie. Farby a obrázky zostanú v Designeri.|Žiadne uložené šablóny.|Stiahnuť JSON',
  ro:'Editează în Designer|Folosește ca filă|Se aplică doar aranjarea. Culorile și imaginile rămân în Designer.|Nu ai șabloane salvate.|Descarcă JSON',
  hu:'Szerkesztés a Designerben|Használat lapként|Csak az elrendezés kerül át. A színek és képek a Designerben maradnak.|Nincsenek mentett sablonok.|JSON letöltése',
  bg:'Редактиране в Designer|Използване като раздел|Прилага се само подредбата. Цветовете и изображенията остават в Designer.|Няма запазени шаблони.|Изтегляне на JSON',
  el:'Επεξεργασία στο Designer|Χρήση ως καρτέλα|Εφαρμόζεται μόνο η διάταξη. Τα χρώματα και οι εικόνες παραμένουν στο Designer.|Δεν υπάρχουν αποθηκευμένα πρότυπα.|Λήψη JSON',
  ru:'Изменить в Designer|Использовать как вкладку|Применяется только раскладка. Цвета и изображения остаются в Designer.|Нет сохранённых шаблонов.|Скачать JSON',
  uk:'Змінити в Designer|Використати як вкладку|Застосовується лише розміщення. Кольори й зображення залишаються в Designer.|Немає збережених шаблонів.|Завантажити JSON',
  th:'แก้ไขใน Designer|ใช้เป็นแท็บ|ใช้เฉพาะการจัดวางอุปกรณ์ สีและภาพยังอยู่ใน Designer|ยังไม่มีแม่แบบที่บันทึกไว้|ดาวน์โหลด JSON'
};
export function libraryWords(lang) {
  const [editDesign,tabOnly,tabNote,empty,download] = (rows[lang] || rows.en).split('|');
  return {editDesign,tabOnly,tabNote,empty,download};
}

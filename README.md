# DSZP Blazepod

Kártyás videótár BlazePod-gyakorlatokhoz, a Diákszempont tantestületének. Statikus oldal: `index.html`, és mellette a gyakorlattervező (`tervezo/`).

A repó nyilvános, ezért csak az oldal kódja van benne. A videók, a borítóképek és a kártyák szövege (`video/`, `kep/`, `kartyak.json`) nem kerülnek bele, ezeket a `.gitignore` is kizárja. Jelszó, titkos kulcs és a kollégák adatai sem tehetők ide.

Belépés iskolai e-mailre küldött kóddal. A kártyák (`bp_cards`), a megjegyzések (`bp_feedback`), a két 6 podos készlet foglalásai (`bp_foglalas`) és a zárt videótár (`blazepod`) Supabase-ben vannak. Az `index.html`-ben lévő kulcs a böngészőnek szánt nyilvános kulcs, a hozzáférést az adatbázis szabályai korlátozzák.

A szerkesztők a fiókmenüből tölthetnek fel videót és borítóképet. A fájl neve a kártya `slug` értéke, például `fenyvalto.mp4` és `fenyvalto.jpg`.

## Gyakorlattervező

A `tervezo/` a főoldal belépését használja. A tanár séma alapján vagy üres lapról tervez, a filmet a böngésző rajzolja ki a mentett tervből, ezért nem készül videófájl. A beküldött terv a `bp_terv` táblába kerül `bekuldve` állapottal, és csak a szerkesztő jóváhagyása után (`kesz`) látják a kollégák. A felolvasott mondatok hangja a zárt tárban van (`hang/tervezo-hang.mp3`), a szerkesztő a fiókmenüből tölti fel; a `mondatok.js` időpontjai ehhez a fájlhoz tartoznak. Ha a `tervezo/` valamelyik fájlja változik, az `index.html`-ben a `?v=` számot is növelni kell.

/* Тексты второй части: клиенты, цены, акты, табель, выписки, требования закона. Строка: ключ | lv | ru | en */
(function () {
var X = `
dialT|laika|времени|of time
dialL|Izmantots {0} atvēlētā laika|Использовано {0} отведённого времени|{0} of the allotted time used
stgAll|Visi posmi pabeigti|Все этапы готовы|All steps done
fxOver|Laiks beidzies|Время вышло|Time is up
fxOk|Sapratu|Понятно|Got it
fxTest|Izmēģinājums. Tā izskatās signāls, kad auto laiks beidzas.|Проверка. Так выглядит сигнал, когда время машины вышло.|Test. This is the alarm shown when a car's time is up.
fxDone|Auto nodots|Машина сдана|Car finished
sndT|Skaņa un vibrācija|Звук и вибрация|Sound and vibration
sndB|Zvana, kad auto laiks beidzas, un īsi atgādina 30 minūtes iepriekš. Darbojas, kamēr lietotne ir atvērta. iPhone telefonos ir tikai skaņa.|Звонит, когда время машины вышло, и коротко напоминает за 30 минут. Работает, пока приложение открыто. На iPhone только звук.|Rings when a car's time is up and gives a short reminder 30 minutes before. Works while the app is open. iPhones have sound only.
sndOn|Ieslēgta|Включены|On
sndOff|Izslēgta|Выключены|Off
sndTest|Izmēģināt signālu|Проверить сигнал|Try the alarm
dmGo|Parādīt piemēru ar 1 minūti|Показать пример с 1 минутой|Show an example with 1 minute left
dmIn|Piemērs pievienots. Pēc minūtes laiks beigsies un atskanēs signāls.|Пример добавлен. Через минуту время выйдет и зазвонит сигнал.|Example added. In a minute its time runs out and the alarm rings.
offL|Turpināsies|Продолжится|Resumes
offP|Ārpus darba laika|Вне рабочего времени|Outside working hours
otGo|Strādāt tagad|Работать сейчас|Work now
otEnd|Beigt šodien|Закончить сегодня|Stop for today
otP|Ārpus darba laika kopš {0}|Вне графика с {0}|Outside hours since {0}
otT|Darbs ārpus darba laika|Работа вне графика|Work outside working hours
k_ot|Taimeris iet arī ārpus darba laika. Nodot līdz: {0}|Таймер идёт и вне графика. Сдать до: {0}|The timer also runs outside working hours. Due: {0}
k_off|Taimeris stāv, turpināsies: {0}|Таймер стоит, продолжится: {0}|The timer is stopped and resumes: {0}
n_ot|Strādā ārpus darba laika: {0}|Работает вне графика: {0}|Working outside hours: {0}
whT|Darba stundas|Рабочие часы|Working hours of the shop
whBtn|Mainīt darba stundas|Изменить рабочие часы|Change working hours
whLun|pusdienas {0}–{1}|обед {0}–{1}|lunch {0}–{1}
whOff|Taimeris iet visu diennakti|Таймер идёт круглосуточно|The timer runs around the clock
whHow|Auto taimeris iet|Таймер машины идёт|The car timer runs
whOn1|Darba stundās|В рабочие часы|In working hours
whOn0|Visu diennakti|Круглосуточно|Around the clock
whDays|Darba dienas|Рабочие дни|Working days
whA|Darba sākums|Начало|Start
whB|Darba beigas|Конец|End
whL|Pusdienas no|Обед с|Lunch from
whM|Pusdienas līdz|Обед до|Lunch until
whHint|Ārpus šīm stundām un svētku dienās taimeris stāv, un termiņš pāriet uz nākamo darba dienu. Nodotajiem auto nekas nemainās.|Вне этих часов и в праздники таймер стоит, а срок переходит на следующий рабочий день. У сданных машин ничего не меняется.|Outside these hours and on public holidays the timer stops and the deadline moves to the next working day. Finished cars are not affected.
e_wh|Pārbaudiet dienas un laiku: pusdienām jābūt darba laikā.|Проверьте дни и время: обед должен быть внутри рабочего дня.|Check the days and times: lunch must be within working hours.
depT|Nodaļa|Отдел|Department
dep_det|Detailing|Detailing|Detailing
dep_sr|Smart Repair|Smart Repair|Smart Repair
dep_dr|Dent Repair|Dent Repair|Dent Repair
dep_ppf|PPF|PPF|PPF
dep_tint|Tonēšana|Тонировка|Tinting
dep_no|Bez auto kartes|Без карточки машины|Without a car card
allDep|Visas nodaļas|Все отделы|All departments
allW|Rādīt visus meistarus|Показать всех мастеров|Show all workers
stDep|Pa nodaļām, bez PVN|По отделам, без PVN|By department, excl. VAT
paint|Lokāla krāsošana|Локальная покраска|Local painting
wheel|Disku slīpēšana un krāsošana|Шлифовка и покраска дисков|Wheel sanding and painting
plast|Plastmasas apdares labošana|Ремонт пластика|Plastic trim repair
leath|Ādas apdares labošana|Ремонт кожи|Leather trim repair
light|Lukturu pulēšana|Полировка фар|Headlight polishing
glass|Stiklu pulēšana|Полировка стёкол|Glass polishing
g_s|Smart Repair|Smart Repair|Smart Repair
g_d|Dent Repair|Dent Repair|Dent Repair
g_n|Tonēšana|Тонировка|Window tinting
dent|Iespiedumu labošana|Удаление вмятин|Dent repair
hail|Krusas bojājumu labošana|Устранение последствий града|Hail damage repair
pzone|Riska zonu aplīmēšana|Оклейка зон риска|Risk zone film
pfull|Visa auto aplīmēšana|Оклейка всего авто|Full car film
tint|Stiklu tonēšana|Тонировка стёкол|Window tinting
tdel|Vecās plēves noņemšana|Снятие старой плёнки|Old film removal
clients|Klienti|Клиенты|Clients
prices|Cenas|Цены|Prices
hours|Darba laiks|Рабочее время|Working hours
hoursS|Laiks|Время|Hours
stmt|Izraksts|Выписка|Statement
law|Likuma prasības|Требования закона|Legal duties
tNow|Tagad|Сейчас|Now
tWorks|Darbi|Работы|Jobs
film|Atsevišķu detaļu aplīmēšana|Оклейка отдельных деталей|Film on single parts
care|Papildu apstrāde|Доп. обработка|Extra treatment
u_pc|gab.|шт.|pcs
u_set|kompl.|компл.|set
u_h|h|ч|h
u_km|km|км|km
vUnit|Mērvienība|Единица|Unit
vDisc|Atlaide|Скидка|Discount
vDiscP|Atlaide, %|Скидка, %|Discount, %
eDisc|Atlaidei jābūt no 0 līdz 99%.|Скидка должна быть от 0 до 99%.|The discount must be between 0 and 99%.
vChk|Kases čeka numurs|Номер кассового чека|Cash register receipt no.
vChkB|Skaidras naudas un kartes maksājumu reģistrē kases aparātā. Rēķins čeku neaizstāj.|Оплату наличными и картой проводят через кассовый аппарат. Счёт чек не заменяет.|Cash and card payments go through the cash register. An invoice does not replace the receipt.
vChkAdd|Ierakstīt čeka numuru|Записать номер чека|Add receipt number
eChk|Ierakstiet čeka numuru.|Впишите номер чека.|Enter the receipt number.
wChk|Kases čeks Nr.|Кассовый чек №|Cash register receipt no.
vGov|Valsts un pašvaldību iestādēm vajadzīgs strukturēts e-rēķins. PDF tām neder, to izraksta grāmatvedības programmā.|Государственным и муниципальным учреждениям нужен структурированный э-счёт. PDF им не подходит, его выписывают в бухгалтерской программе.|State and municipal bodies need a structured e-invoice. A PDF is not enough; issue it in the accounting software.
vAddrLaw|likums to prasa PVN rēķinā|закон требует её в счёте с PVN|required by law on a VAT invoice
vCrDo|Izrakstīt kredītrēķinu|Выписать кредитный счёт|Issue a credit note
vCrB|Rēķins {0}, atlikusī summa {1}. Kredītrēķins samazina summu un atsaucas uz sākotnējo rēķinu.|Счёт {0}, остаток {1}. Кредитный счёт уменьшает сумму и ссылается на исходный счёт.|Invoice {0}, remaining {1}. The credit note lowers the amount and refers to the original invoice.
vCrHow|Cik samazināt|На сколько уменьшить|How much to credit
vCrAll|Visu summu|Всю сумму|Full amount
vCrPart|Daļu|Часть|Part
vCrSum|Summa ar PVN, EUR|Сумма с PVN, EUR|Amount incl. VAT, EUR
vCrWhy|Iemesls|Причина|Reason
vCrWhyP|Piemēram, kļūda cenā|Например, ошибка в цене|For example, wrong price
vCrMake|Izrakstīt|Выписать|Issue
vCrOk|Kredītrēķins izrakstīts.|Кредитный счёт выписан.|Credit note issued.
eCrSum|Summai jābūt lielākai par nulli un ne lielākai par {0}.|Сумма должна быть больше нуля и не больше {0}.|The amount must be above zero and at most {0}.
eCrWhy|Norādiet iemeslu.|Укажите причину.|Enter the reason.
vCrLine|Summas samazinājums|Уменьшение суммы|Amount reduction
vCrd|Kreditēts|Закрыт кредитным|Credited
vCrdB|Kredītrēķins: {0}. Atlikusī summa: {1}.|Кредитный счёт: {0}. Остаток: {1}.|Credit note: {0}. Remaining amount: {1}.
vRefNo|Sākotnējais rēķins|Исходный счёт|Original invoice
wCr|Kredītrēķins|Кредитный счёт|Credit note
wCrFile|Kreditrekins|Kreditrekins|Credit_note
wCrT|Samazinājums kopā|Итого уменьшение|Total credit
wToInv|Pie rēķina Nr.|К счёту №|For invoice no.
wToDate|Rēķina datums|Дата счёта|Invoice date
wReason|Iemesls|Причина|Reason
wTotal2|Kopā|Итого|Total
clFind|Meklēt: vārds, tālrunis, auto numurs|Поиск: имя, телефон, номер авто|Search: name, phone, plate
clNew|Jauns klients|Новый клиент|New client
clEdit|Labot klientu|Изменить клиента|Edit client
clN|auto: {0}|авто: {0}|cars: {0}
clNone|Klientu nav. Tie parādās, kad pieņemat auto vai izrakstāt rēķinu.|Клиентов нет. Они появляются, когда вы принимаете авто или выписываете счёт.|No clients yet. They appear when you accept a car or issue an invoice.
clName|Vārds, uzvārds vai nosaukums|Имя, фамилия или название|Name or company
clTotal|Rēķini kopā|Счета всего|Invoiced in total
clCall|Zvanīt|Позвонить|Call
clCars|Auto|Автомобили|Cars
clHist|Darbu vēsture|История работ|Work history
clData|Klienta dati|Данные клиента|Client data
clDataB|Klients drīkst lūgt savu datu kopiju vai dzēšanu.|Клиент вправе попросить копию своих данных или их удаление.|A client may ask for a copy of their data or its deletion.
clCopy|Datu kopija|Копия данных|Copy of data
clCopyT|Klienta datu kopija|Копия данных клиента|Copy of client data
clPhotos|Saglabātas auto fotogrāfijas: {0}.|Сохранено фотографий авто: {0}.|Stored car photos: {0}.
clDel|Dzēst datus|Удалить данные|Delete data
clDelB|Tiks dzēsts vārds, kontakti un nodoto auto fotogrāfijas. Rēķini un akti paliek, jo tos likums liek glabāt.|Будут удалены имя, контакты и фото сданных авто. Счета и акты останутся: закон требует их хранить.|The name, contacts and photos of finished cars will be deleted. Invoices and acts stay because the law requires keeping them.
clGone|Klienta dati dzēsti.|Данные клиента удалены.|Client data deleted.
clNoId|Personas kodu nerakstiet: darbam un rēķinam tas nav vajadzīgs.|Персональный код не записывайте: для работы и счёта он не нужен.|Do not record the personal ID code: neither the job nor the invoice needs it.
eClDup|Šis tālrunis jau ir klientam {0}.|Этот телефон уже есть у клиента {0}.|This phone already belongs to {0}.
known|Auto jau bijis: dati aizpildīti.|Авто уже было: данные заполнены.|Known car: details filled in.
dealH|Klients un cena|Клиент и цена|Client and price
dealT|Vienošanās par cenu|Договорённая цена|Agreed price
dealS|ar PVN|с PVN|incl. VAT
dealAdd|Pievienot pakalpojumu…|Добавить услугу…|Add a service…
dealOwn|Cits pakalpojums|Другая услуга|Other service
dealSum|Kopā ar PVN|Итого с PVN|Total incl. VAT
dealNone|Klients un cena nav norādīti.|Клиент и цена не указаны.|Client and price not set.
dealFill|Norādīt klientu un cenu|Указать клиента и цену|Set client and price
dealDup|Šis pakalpojums jau ir pievienots.|Эта услуга уже добавлена.|This service is already added.
eDeal|Katram pakalpojumam vajag nosaukumu un cenu.|У каждой услуги должны быть название и цена.|Each service needs a name and a price.
readyT|Solīts nodot|Обещано к|Promised by
fromP|no {0}|от {0}|from {0}
fromS|no|от|from
clsT|Auto veids|Тип авто|Car type
cls0|Vieglais auto|Легковой|Car
cls1|Džips, krosovers, minivens|Джип, кроссовер, минивэн|SUV, crossover, minivan
cls2|Buss|Бус|Van
cls0s|Vieglais|Легковой|Car
cls1s|Džips|Джип|SUV
cls2s|Buss|Бус|Van
g_w|Mazgāšana|Мойка|Washing
g_i|Salons|Салон|Interior
g_b|Detailings un pulēšana|Детейлинг и полировка|Detailing and polishing
g_c|Pārklājumi un apstrāde|Покрытия и обработка|Coatings and treatment
g_f|PPF aizsargplēve|Защитная плёнка PPF|PPF protective film
g_t|Lidostas transfērs|Трансфер в аэропорт|Airport transfer
prB|Cenas ar PVN, eiro. Sākumā ņemtas no elitedetailing.lv, pārbaudiet tās.|Цены с PVN, в евро. Взяты с elitedetailing.lv, проверьте их.|Prices incl. VAT, in euros. Taken from elitedetailing.lv, please check them.
prNew|Jauns pakalpojums|Новая услуга|New service
prEdit|Labot cenu|Изменить цену|Edit price
prFrom|Cenas veids|Вид цены|Price type
prFix|Noteikta cena|Точная цена|Fixed price
prMin|Cena no|Цена от|Price from
prGroup|Grupa|Группа|Group
prSv|Darba posmi|Этапы работы|Job steps
prDel|Noņemt no cenrāža|Убрать из прайса|Remove from price list
ePrName|Ierakstiet nosaukumu latviski.|Впишите название на латышском.|Enter the name in Latvian.
ePrice|Pārbaudiet cenas: tām jābūt lielākām par nulli.|Проверьте цены: они должны быть больше нуля.|Check the prices: they must be above zero.
aT|Akts ar klientu|Акт с клиентом|Act with the client
aIn|Pieņemšanas akts|Акт приёмки|Acceptance act
aOut|Nodošanas akts|Акт выдачи|Hand-over act
aSigned|Parakstīts|Подписан|Signed
aUnsigned|Nav paraksta|Без подписи|Not signed
aNone|Nav aizpildīts|Не заполнен|Not filled in
aFill|Aizpildīt|Заполнить|Fill in
aChg|Pēc paraksta cena mainīta. Saskaņojiet to ar klientu un parakstiet aktu no jauna.|После подписи цена изменена. Согласуйте её с клиентом и подпишите акт заново.|The price changed after signing. Agree it with the client and sign the act again.
aNoDeal|Vispirms norādiet klientu un cenu: tie ir akta daļa.|Сначала укажите клиента и цену: они входят в акт.|Set the client and price first: they are part of the act.
aDate|Datums|Дата|Date
aKm|Nobraukums, km|Пробег, км|Mileage, km
aKeys|Atslēgu skaits|Сколько ключей|Number of keys
aFuel|Degviela|Топливо|Fuel
f0|Tukša|Пусто|Empty
f1|1/4|1/4|1/4
f2|1/2|1/2|1/2
f3|3/4|3/4|3/4
f4|Pilna|Полный|Full
aItems|Mantas salonā|Вещи в салоне|Items in the car
aItemsP|Bērnu sēdeklis, dokumenti|Детское кресло, документы|Child seat, documents
aState|Auto stāvoklis pieņemot|Состояние авто при приёмке|Car condition on acceptance
aDone|Nodošana klientam|Выдача клиенту|Hand-over to the client
aWorks|Darbi un cena|Работы и цена|Work and price
aOkT|Klienta vērtējums|Оценка клиента|Client's verdict
aOk1|Pretenziju nav|Претензий нет|No complaints
aOk0|Ir piezīmes|Есть замечания|Has remarks
aClaim|Klienta piezīmes|Замечания клиента|Client's remarks
aAdvice|Ieteikumi kopšanai|Советы по уходу|Care advice
aAdviceP|Piemēram, 7 dienas nemazgāt|Например, 7 дней не мыть|For example, do not wash for 7 days
aLang|Akta valoda|Язык акта|Language of the act
aTook|Auto pieņēma|Авто принял|Car accepted by
aGave|Auto nodeva|Авто выдал|Car handed over by
aSaved|Akts parakstīts un saglabāts.|Акт подписан и сохранён.|Act signed and saved.
aSavedNo|Akts saglabāts bez paraksta.|Акт сохранён без подписи.|Act saved without a signature.
aTextIn|Klients apstiprina aktā norādīto auto stāvokli, darbus un cenu. Par papildu darbiem vai cenas izmaiņām puses vienojas pirms to veikšanas. Akts sagatavots divos eksemplāros, viens paliek klientam.|Клиент подтверждает указанные в акте состояние авто, работы и цену. О дополнительных работах или изменении цены стороны договариваются до их выполнения. Акт составлен в двух экземплярах, один остаётся у клиента.|The client confirms the car condition, work and price stated in this act. Extra work or a price change is agreed before it is done. The act is made in two copies, one for the client.
aTextOut|Klients saņēmis auto. Paraksts neierobežo patērētāja likumīgās tiesības: par pakalpojuma neatbilstību līgumam patērētājs var iesniegt prasījumu divu gadu laikā.|Клиент получил авто. Подпись не ограничивает законных прав потребителя: о несоответствии услуги договору он может заявить в течение двух лет.|The client has received the car. Signing does not limit statutory consumer rights: a claim about a service that does not match the contract can be made within two years.
aTextPv|Klients iepazīstināts ar informāciju par personas datu apstrādi.|Клиент ознакомлен с информацией об обработке персональных данных.|The client has been informed about personal data processing.
eKm|Nobraukumu rakstiet ar cipariem.|Пробег пишите цифрами.|Enter the mileage in digits.
eKeys|Atslēgu skaitu rakstiet ar cipariem.|Число ключей пишите цифрами.|Enter the number of keys in digits.
eSig|Ierakstiet, kas parakstās.|Впишите, кто подписывает.|Enter who is signing.
eClaim|Ierakstiet klienta piezīmes.|Впишите замечания клиента.|Enter the client's remarks.
sigT|Klienta paraksts|Подпись клиента|Client's signature
sigS|ar pirkstu|пальцем|with a finger
sigX|Notīrīt|Стереть|Clear
sigWho|Kas parakstās|Кто подписывает|Signed by
sigRe|Akts jau ir parakstīts. Ja saglabāsiet izmaiņas, vecais paraksts tiks dzēsts un klientam būs jāparakstās no jauna.|Акт уже подписан. Если сохранить изменения, старая подпись удалится и клиенту нужно подписать заново.|The act is already signed. Saving changes deletes the old signature and the client must sign again.
dmgT|Bojājumi|Повреждения|Damage
dmgNo|Redzamu bojājumu nav|Видимых повреждений нет|No visible damage
dmgHow|Pieskarieties vietai shēmā un izvēlieties bojājumu.|Нажмите на место на схеме и выберите повреждение.|Tap the place on the diagram and pick the damage.
zFront|priekša|перед|front
zRear|aizmugure|зад|rear
zL|kreisā puse|левая сторона|left side
zR|labā puse|правая сторона|right side
z_fb|Priekšējais bampers|Передний бампер|Front bumper
z_hd|Pārsegs|Капот|Bonnet
z_ws|Vējstikls|Лобовое стекло|Windscreen
z_rf|Jumts|Крыша|Roof
z_rg|Aizmugurējais stikls|Заднее стекло|Rear window
z_tr|Bagāžnieks|Багажник|Boot
z_rb|Aizmugurējais bampers|Задний бампер|Rear bumper
z_lfw|Kreisais priekšējais spārns|Левое переднее крыло|Left front wing
z_lfd|Kreisās priekšējās durvis|Левая передняя дверь|Left front door
z_lrd|Kreisās aizmugurējās durvis|Левая задняя дверь|Left rear door
z_lrw|Kreisais aizmugurējais spārns|Левое заднее крыло|Left rear wing
z_rfw|Labais priekšējais spārns|Правое переднее крыло|Right front wing
z_rfd|Labās priekšējās durvis|Правая передняя дверь|Right front door
z_rrd|Labās aizmugurējās durvis|Правая задняя дверь|Right rear door
z_rrw|Labais aizmugurējais spārns|Правое заднее крыло|Right rear wing
z_wfl|Kreisais priekšējais disks|Левый передний диск|Left front wheel
z_wfr|Labais priekšējais disks|Правый передний диск|Right front wheel
z_wrl|Kreisais aizmugurējais disks|Левый задний диск|Left rear wheel
z_wrr|Labais aizmugurējais disks|Правый задний диск|Right rear wheel
z_sal|Salons|Салон|Interior
d_scr|Skrāpējums|Царапина|Scratch
d_dent|Iespiedums|Вмятина|Dent
d_chip|Nošķēlums|Скол|Chip
d_crack|Plaisa|Трещина|Crack
d_paint|Krāsas defekts|Дефект краски|Paint defect
d_rust|Rūsa|Ржавчина|Rust
d_stain|Traips|Пятно|Stain
d_miss|Trūkst detaļas|Нет детали|Part missing
shNone|Darba diena nav sākta|Рабочий день не начат|Workday not started
shNoneB|Nospiediet, kad sākat strādāt.|Нажмите, когда начинаете работать.|Tap when you start working.
shOn|Sākt darba dienu|Начать рабочий день|Start workday
shOnOk|Darba diena sākta plkst. {0}.|Рабочий день начат в {0}.|Workday started at {0}.
shSince|Darbā kopš {0}|На работе с {0}|At work since {0}
shBr|Pārtraukums kopš {0}|Перерыв с {0}|On a break since {0}
shDone|nostrādāts {0} h|отработано {0} ч|{0} h worked
shPause|Pārtraukums|Перерыв|Break
shOff|Beigt darbu|Закончить день|End workday
shOffOk|Darba diena beigta, nostrādāts {0} h.|Рабочий день закончен, отработано {0} ч.|Workday ended, {0} h worked.
shStopT|Apturēt arī auto taimerus?|Остановить и таймеры авто?|Pause the car timers too?
shStopY|Jā, apturēt|Да, остановить|Yes, pause
shRunT|Turpināt auto taimerus?|Продолжить таймеры авто?|Resume the car timers?
shRunY|Jā, turpināt|Да, продолжить|Yes, resume
shOld|Nav pabeigta diena {0}|Не закрыт день {0}|Day {0} was not closed
shOldB|Aizmirsts nospiest «Beigt darbu».|Забыли нажать «Закончить день».|“End workday” was not tapped.
shOldGo|Norādīt beigas|Указать окончание|Set the end
shFixB|Darba diena sākta plkst. {0}. Cikos beidzāt?|Рабочий день начат в {0}. Во сколько закончили?|The workday started at {0}. When did it end?
shAt|Darbā|На работе|At work
shOnBr|Pārtraukums|Перерыв|On a break
prevP|Iepriekšējais periods|Предыдущий период|Previous period
nextP|Nākamais periods|Следующий период|Next period
tsT|Darba laika uzskaite|Табель рабочего времени|Working time record
tsWork|Nostrādāts|Отработано|Worked
tsNorm|Norma|Норма|Norm
tsOt|Virsstundas|Сверхурочно|Overtime
tsNight|Naktī|Ночью|Night
tsRest|Brīvdienās|В выходные|Rest days
tsHol|Svētkos|В праздники|Holidays
tsIdle|Dīkstāve|Простой|Idle time
tsDays|Dienas|Дней|Days
tsAbs|Prombūtne|Отсутствие|Absence
tsOf|norma {0}, dienas: {1}|норма {0}, дней: {1}|norm {0}, days: {1}
tsWarn|jāpārbauda: {0}|проверить: {0}|to check: {0}
tsLook|Jāpārbauda|Нужно проверить|To check
tsOk|Apstiprināt mēnesi|Подтвердить месяц|Confirm the month
tsOkT|Mēnesis apstiprināts.|Месяц подтверждён.|Month confirmed.
tsOkP|Apstiprināts|Подтверждён|Confirmed
tsOkAt|Darbinieks apstiprinājis {0}.|Работник подтвердил {0}.|Confirmed by the worker on {0}.
tsOkIn|Apstiprināts lietotnē|Подтверждено в приложении|Confirmed in the app
tsNotOk|Darbinieks šo mēnesi vēl nav apstiprinājis.|Работник этот месяц ещё не подтвердил.|The worker has not confirmed this month yet.
tsRight|Ja kaut kas nav pareizi, pasakiet vadītājam: labot var tikai viņš, un katrs labojums ir redzams.|Если что-то не так, скажите руководителю: исправляет только он, и каждая правка видна.|If something is wrong, tell the manager: only they can correct it, and every correction is visible.
tsBy|Uzskaiti pārbaudīja|Табель проверил|Checked by
tsMode|Darba laika veids|Вид рабочего времени|Working time type
tsM0|Normālais|Обычное|Normal
tsM1|Summētais|Суммированное|Aggregated
tsM0B|Virsstundas skaita par dienu: vairāk nekā 8 h, pirms svētkiem vairāk nekā 7 h.|Сверхурочные считаются по дням: больше 8 ч, перед праздником больше 7 ч.|Overtime is counted per day: over 8 h, or over 7 h before a holiday.
tsM1B|Virsstundas skaita par mēnesi: virs mēneša normas, svētku stundas atsevišķi.|Сверхурочные считаются за месяц: сверх месячной нормы, праздничные часы отдельно.|Overtime is counted per month: above the monthly norm, holiday hours separately.
ab_vac|Atvaļinājums|Отпуск|Holiday leave
ab_sick|Darbnespēja|Больничный|Sick leave
ab_unp|Bez algas|Без оплаты|Unpaid leave
ab_off|Brīva diena|Выходной|Day off
dHol|svētku diena|праздник|public holiday
dOff|brīvdiena|выходной|rest day
dOt|virsstundas {0}|сверхурочно {0}|overtime {0}
dNight|naktī {0}|ночью {0}|night {0}
dRest|brīvdienās {0}|в выходные {0}|rest days {0}
dHolh|svētkos {0}|в праздники {0}|holidays {0}
dIdle|dīkstāve {0}|простой {0}|idle {0}
dFix|labots|исправлено|corrected
dBr|pārtraukums {0}|перерыв {0}|break {0}
dPrev|no iepriekšējās dienas|с предыдущего дня|from the previous day
tFrom|No|С|From
tTo|Līdz|До|To
tBr|Pārtraukums, min|Перерыв, мин|Break, min
tIdle|Dīkstāve, min|Простой, мин|Idle time, min
tAb|Prombūtne|Отсутствие|Absence
tWhy|Labojuma iemesls|Причина правки|Reason for the correction
tHint|Labojums paliek vēsturē, un darbinieks to redz.|Правка остаётся в истории, и работник её видит.|The correction stays in the history and the worker can see it.
tWas|Bija: {0}|Было: {0}|Was: {0}
tEmpty|tukšs|пусто|empty
eDay|Pārbaudiet laiku un pārtraukumu.|Проверьте время и перерыв.|Check the times and the break.
eFut|Laiks vēl nav pienācis.|Это время ещё не наступило.|That time is in the future.
eTo|Norādiet, cikos darbs beidzās.|Укажите, во сколько закончили.|Enter the end time.
eOver|Šis laiks pārklājas ar citu maiņu.|Это время пересекается с другой сменой.|This time overlaps another shift.
eWhy|Ierakstiet labojuma iemeslu.|Впишите причину правки.|Enter the reason for the correction.
wOpen|{0}: diena nav pabeigta|{0}: день не закрыт|{0}: day not closed
wBreak|{0}: vairāk nekā 6 h bez 30 min pārtraukuma|{0}: больше 6 ч без перерыва 30 мин|{0}: over 6 h without a 30 min break
wRest|{0}: starp maiņām mazāk nekā 12 h atpūtas|{0}: между сменами меньше 12 ч отдыха|{0}: under 12 h rest between shifts
wOt|Virsstundas pārsniedz vidēji 8 h nedēļā|Сверхурочных больше 8 ч в неделю в среднем|Overtime exceeds 8 h a week on average
stM1|Mēnesis|Месяц|Month
stQ1|Ceturksnis|Квартал|Quarter
stY1|Gads|Год|Year
stQ|{0}. ceturksnis {1}|{0}-й квартал {1}|Q{0} {1}
stY|{0}. gads|{0} год|Year {0}
psT|Izraksts par periodu|Выписка за период|Period statement
stTotal|Izrakstīts ar PVN|Выставлено с PVN|Invoiced incl. VAT
stN|rēķini: {0}|счета: {0}|invoices: {0}
stNet|Bez PVN|Без PVN|Excl. VAT
stCr|kredītrēķini: {0}, {1}|кредитные: {0}, {1}|credit notes: {0}, {1}
stVat|PVN|PVN|VAT
stVatB|pēc rēķina datuma|по дате счёта|by invoice date
stPay|Pēc apmaksas veida|По способу оплаты|By payment method
stVd|Anulēti rēķini|Аннулированные счета|Cancelled invoices
stNob|Nodotie auto bez rēķina|Сданные авто без счёта|Finished cars without an invoice
stSv|Pakalpojumi, bez PVN|Услуги, без PVN|Services, excl. VAT
stW|Darbinieki|Работники|Workers
stList|Rēķini šajā periodā|Счета за этот период|Invoices in this period
stDl|Ja PVN periods beidzas kopā ar šo periodu, deklarāciju iesniedz līdz {0}. Datumu un summas pārbauda grāmatvedis.|Если период PVN кончается вместе с этим периодом, декларацию сдают до {0}. Дату и суммы проверяет бухгалтер.|If the VAT period ends with this period, the return is due by {0}. The accountant checks the date and the amounts.
stFrom|Periods|Период|Period
stMade|Sagatavots|Подготовлено|Prepared
stSum|Kopsavilkums|Итоги|Summary
stWhat|Dokumenti|Документы|Documents
stInv|Rēķini|Счета|Invoices
stCrs|Kredītrēķini|Кредитные счета|Credit notes
stNote|Izraksts sagatavots pēc rēķinu datuma no lietotnes datiem. Tas ir darba dokuments grāmatvedim, nevis PVN deklarācija.|Выписка составлена по дате счетов из данных приложения. Это рабочий документ для бухгалтера, а не декларация PVN.|Prepared by invoice date from the app data. This is a working document for the accountant, not a VAT return.
pvT|Informācija par personas datiem|Информация о персональных данных|Personal data notice
pvForC|Klientiem|Для клиентов|For clients
pvForW|Darbiniekiem|Для работников|For workers
pvTold|Klients informēts|Клиент проинформирован|Client informed
pvPdf|Paziņojums klientam (PDF)|Уведомление для клиента (PDF)|Notice for the client (PDF)
pvOk|Informācija izlasīta|Информация прочитана|I have read this
pvOkT|Paldies, atzīmēts.|Спасибо, отмечено.|Thank you, noted.
pvCardT|Kā tiek izmantoti jūsu dati|Как используются ваши данные|How your data is used
pvCardB|Izlasiet un apstipriniet vienreiz.|Прочитайте и подтвердите один раз.|Read and confirm once.
pvRead|Lasīt|Прочитать|Read
lawB|Lietotne pārbauda savus datus. Izsaukuma zīme rāda, kas vēl jāizdara.|Приложение проверяет свои данные. Восклицательный знак показывает, что ещё сделать.|The app checks its own data. An exclamation mark shows what is left to do.
lawBad|Vēl jāizdara: {0}|Осталось сделать: {0}|Still to do: {0}
lawAll|Viss izpildīts|Всё выполнено|All done
lawBtn|Atvērt sarakstu|Открыть список|Open the list
lawPan|Akti, uzskaite, datu aizsardzība, arhīvs|Акты, табель, защита данных, архив|Acts, time records, data protection, archive
lawDocs|Paziņojumi par datiem|Уведомления о данных|Data notices
lawKeep|Cik ilgi glabāt|Сколько хранить|How long to keep
lawNote|Saraksts ir palīgs, nevis jurista atzinums. Tekstus un termiņus apstiprina grāmatvedis vai jurists.|Список помогает, но не заменяет заключение юриста. Тексты и сроки подтверждает бухгалтер или юрист.|The list is an aid, not legal advice. An accountant or lawyer confirms the texts and periods.
lk1|Rēķini un akti|Счета и акты|Invoices and acts
lk1v|vismaz 5 gadi|не меньше 5 лет|at least 5 years
lk2|Algu dokumenti, darba laiks|Зарплатные документы, табель|Pay documents, time records
lk2v|10 gadi|10 лет|10 years
lk3|Grāmatvedības reģistri|Бухгалтерские регистры|Accounting registers
lk3v|10 gadi|10 лет|10 years
lk4|Auto fotogrāfijas|Фотографии авто|Car photos
lk4v|2 gadi, uzņēmuma izvēle|2 года, решение фирмы|2 years, company's choice
lCo|Uzņēmuma rekvizīti|Реквизиты фирмы|Company details
lCoL|Rēķina obligātie dati: PVN likuma 125. pants|Обязательные данные счёта: ст. 125 закона о PVN|Mandatory invoice data: VAT Law, s. 125
lCoOk|PVN un konts norādīti|PVN и счёт указаны|VAT and account are set
lCoVat|Nav norādīts, vai uzņēmums ir PVN maksātājs|Не указано, платит ли фирма PVN|VAT status is not set
lCoIban|Nav bankas konta|Нет банковского счёта|Bank account missing
lTs|Darba laika uzskaite|Учёт рабочего времени|Working time records
lTsL|Virsstundas, nakts un svētku darbs atsevišķi: Darba likuma 137. pants|Сверхурочные, ночь и праздники отдельно: ст. 137 закона о труде|Overtime, night and holiday work separately: Labour Law, s. 137
lTsOk|Uzskaite sakārtota|Табель в порядке|Records are in order
lTsOld|Nepabeigtas darba dienas: {0}|Незакрытых рабочих дней: {0}|Workdays not closed: {0}
lTsNok|Mēnesi nav apstiprinājuši: {0} ({1})|Месяц не подтвердили: {0} ({1})|Month not confirmed by: {0} ({1})
lPv|Darbinieku informēšana par datiem|Работники и их данные|Workers informed about data
lPvL|Datu regulas (GDPR) 13. pants|Ст. 13 регламента GDPR|GDPR, Article 13
lPvN|Iepazinušies {0} no {1}|Ознакомились {0} из {1}|Informed: {0} of {1}
lAct|Pieņemšanas akti|Акты приёмки|Acceptance acts
lActL|Pierāda auto stāvokli un cenu, par ko vienojāties|Доказывают состояние авто и договорённую цену|Prove the car condition and the agreed price
lActOk|Visiem auto darbā ir parakstīts akts|У всех авто в работе акт подписан|Every car in work has a signed act
lActN|Auto bez parakstīta akta: {0}|Авто без подписанного акта: {0}|Cars without a signed act: {0}
lInv|Rēķini laikā un ar adresi|Счета вовремя и с адресом|Invoices on time, with address
lInvL|Rēķinu izraksta 15 dienu laikā: PVN likuma 131. pants|Счёт выписывают за 15 дней: ст. 131 закона о PVN|Invoice within 15 days: VAT Law, s. 131
lInvOk|Nokavētu nav|Просроченных нет|None overdue
lInvN|Nodoti pirms vairāk nekā 12 dienām bez rēķina: {0}|Сданы больше 12 дней назад без счёта: {0}|Finished over 12 days ago without an invoice: {0}
lInvA|Rēķini bez klienta adreses: {0}|Счета без адреса клиента: {0}|Invoices without a client address: {0}
lChk|Kases čeki|Кассовые чеки|Cash register receipts
lChkL|Skaidrā naudā un ar karti: MK noteikumi Nr. 96|Наличные и карта: правила КМ № 96|Cash and card: Cabinet Regulation No. 96
lChkOk|Čeku numuri ierakstīti|Номера чеков записаны|Receipt numbers recorded
lChkN|Rēķini bez čeka numura: {0}|Счета без номера чека: {0}|Invoices without a receipt number: {0}
lBk|Arhīva kopija|Архивная копия|Archive copy
lBkL|Dokumentu glabāšana: Grāmatvedības likuma 28. pants|Хранение документов: ст. 28 закона о бухучёте|Keeping documents: Accounting Law, s. 28
lBkNo|Kopija vēl nav saglabāta|Копия ещё не сохранена|No copy saved yet
lBkN|Pēdējā kopija pirms {0} dienām|Последняя копия {0} дн. назад|Last copy {0} days ago
lPh|Vecās fotogrāfijas|Старые фотографии|Old photos
lPhL|Datus neglabā ilgāk, nekā vajag|Данные не хранят дольше, чем нужно|Data is not kept longer than needed
lPhN|Auto, kas nodoti pirms vairāk nekā 2 gadiem: {0}|Авто, сданные больше 2 лет назад: {0}|Cars finished over 2 years ago: {0}
phOldB|Dzēst fotogrāfijas auto, kas nodoti pirms vairāk nekā 2 gadiem ({0})? Rēķini un akti paliks.|Удалить фото авто, сданных больше 2 лет назад ({0})? Счета и акты останутся.|Delete photos of cars finished over 2 years ago ({0})? Invoices and acts stay.
phOldY|Dzēst fotogrāfijas|Удалить фото|Delete photos
bkT|Arhīvs|Архив|Archive
bkB|Viens fails ar visiem datiem un fotogrāfijām. Saglabājiet to reizi nedēļā citā vietā: ja ierīce pazūd, dati ir failā.|Один файл со всеми данными и фото. Сохраняйте его раз в неделю в другом месте: если устройство потеряется, данные есть в файле.|One file with all data and photos. Save it elsewhere once a week: if the device is lost, the data is in the file.
bkGo|Saglabāt|Сохранить|Save
bkIn|Atjaunot|Восстановить|Restore
bkOk|Arhīvs saglabāts lejupielādēs.|Архив сохранён в загрузках.|Archive saved to downloads.
bkInT|Atjaunot no arhīva?|Восстановить из архива?|Restore from the archive?
bkInB|Arhīvs no {0}: auto {1}, rēķini {2}. Tas aizstās visus datus šajā ierīcē.|Архив от {0}: авто {1}, счетов {2}. Он заменит все данные на этом устройстве.|Archive of {0}: cars {1}, invoices {2}. It will replace all data on this device.
bkInY|Aizstāt datus|Заменить данные|Replace the data
bkInOk|Dati atjaunoti.|Данные восстановлены.|Data restored.
bkBad|Šis nav Elite Detailing arhīva fails.|Это не файл архива Elite Detailing.|This is not an Elite Detailing archive file.
clrT|Ko dzēst?|Что удалить?|What to delete?
clrB|Pirms pilnīgas dzēšanas lietotne saglabās arhīvu. Izrakstītos rēķinus un darba laika uzskaiti likums liek glabāt gadiem.|Перед полным удалением приложение сохранит архив. Выписанные счета и табель закон требует хранить годами.|Before deleting everything the app saves an archive. The law requires keeping issued invoices and time records for years.
clrDemo|Dzēst tikai piemērus|Удалить только примеры|Delete examples only
clrAll|Saglabāt arhīvu un dzēst visu|Сохранить архив и удалить всё|Save archive and delete everything
clrSeed|Saglabāt arhīvu un sākt ar piemēriem|Сохранить архив и начать с примеров|Save archive and start with examples
`;
var K = ["lv", "ru", "en"];
X.trim().split("\n").forEach(function (l) { var p = l.split("|"); if (p.length !== 4) throw new Error("lang2: " + l); K.forEach(function (k, i) { if (p[0] in window.LANG[k]) throw new Error("lang2 dup: " + p[0]); window.LANG[k][p[0]] = p[i + 1]; }); });
/* Уведомления о данных: {co} — фирма, {ct} — контакты */
var C = {
lv: [["Pārzinis", "{co}. Saziņai par datiem: {ct}."], ["Kādus datus apstrādājam", "Vārds, uzvārds vai uzņēmuma nosaukums, tālrunis, e-pasts, adrese rēķinam, auto marka, numurs, VIN, nobraukums, auto fotogrāfijas, paraksts aktā, darbu un maksājumu vēsture."], ["Kāpēc un uz kāda pamata", "Lai pieņemtu auto, izpildītu darbu un sazinātos ar jums: līguma izpilde (Datu regulas 6. panta 1. punkta b apakšpunkts). Lai izrakstītu un glabātu rēķinus: juridisks pienākums (c apakšpunkts). Auto stāvokļa fotogrāfijas strīdu risināšanai: uzņēmuma leģitīmās intereses (f apakšpunkts)."], ["Vai dati jāsniedz obligāti", "Kontaktinformācija vajadzīga, lai izpildītu pasūtījumu, bet nosaukums un adrese, lai izrakstītu rēķinu. Bez tiem pakalpojumu vai rēķinu nevaram nodrošināt. Personas kodu neprasām."], ["Kas datus saņem", "Uzņēmuma darbinieki, grāmatvedis un IT pakalpojumu sniedzēji, kā arī valsts iestādes, ja to prasa likums. Datus nepārdodam."], ["Cik ilgi glabājam", "Rēķinus un aktus vismaz 5 gadus, kā prasa Grāmatvedības likums. Auto fotogrāfijas līdz 2 gadiem pēc auto nodošanas. Pārējos kontaktus, kamēr esat klients vai līdz lūgumam tos dzēst."], ["Jūsu tiesības", "Varat lūgt piekļuvi datiem, to labošanu, dzēšanu, apstrādes ierobežošanu vai pārnešanu un iebilst pret apstrādi, rakstot uz iepriekš norādīto adresi. Sūdzību var iesniegt Datu valsts inspekcijā (dvi.gov.lv). Automatizētus lēmumus par jums nepieņemam."]],
ru: [["Кто отвечает за данные", "{co}. По вопросам о данных: {ct}."], ["Какие данные мы обрабатываем", "Имя, фамилия или название фирмы, телефон, эл. почта, адрес для счёта, марка авто, номер, VIN, пробег, фотографии авто, подпись в акте, история работ и оплат."], ["Зачем и на каком основании", "Чтобы принять авто, выполнить работу и связаться с вами: исполнение договора (ст. 6, п. 1 b регламента GDPR). Чтобы выписывать и хранить счета: юридическая обязанность (п. 1 c). Фотографии состояния авто на случай спора: законные интересы фирмы (п. 1 f)."], ["Обязательно ли давать данные", "Контакты нужны, чтобы выполнить заказ, а имя и адрес, чтобы выписать счёт. Без них мы не можем оказать услугу или выписать счёт. Персональный код мы не спрашиваем."], ["Кто получает данные", "Работники фирмы, бухгалтер и поставщики IT-услуг, а также государственные учреждения, если этого требует закон. Данные мы не продаём."], ["Сколько храним", "Счета и акты не меньше 5 лет, как требует закон о бухучёте. Фотографии авто до 2 лет после выдачи. Остальные контакты, пока вы наш клиент или пока не попросите их удалить."], ["Ваши права", "Вы можете запросить доступ к данным, их исправление, удаление, ограничение обработки или перенос и возразить против обработки, написав по указанному выше адресу. Жалобу можно подать в Государственную инспекцию данных (dvi.gov.lv). Автоматических решений о вас мы не принимаем."]],
en: [["Controller", "{co}. Contact for data matters: {ct}."], ["What data we process", "Name or company name, phone, e-mail, address for the invoice, car make, plate, VIN, mileage, car photos, signature on the act, history of work and payments."], ["Why and on what basis", "To accept the car, do the work and contact you: performance of a contract (GDPR Article 6(1)(b)). To issue and keep invoices: legal obligation (6(1)(c)). Photos of the car condition in case of a dispute: the company's legitimate interests (6(1)(f))."], ["Do you have to provide data", "Contact details are needed to carry out the order, and the name and address to issue an invoice. Without them we cannot provide the service or the invoice. We do not ask for your personal ID code."], ["Who receives the data", "Company staff, the accountant and IT service providers, and public authorities where the law requires it. We do not sell data."], ["How long we keep it", "Invoices and acts for at least 5 years, as the Accounting Law requires. Car photos for up to 2 years after hand-over. Other contact details while you are a client or until you ask us to delete them."], ["Your rights", "You can ask for access, correction, deletion, restriction or portability of your data and object to processing by writing to the address above. You can complain to the Data State Inspectorate (dvi.gov.lv). We make no automated decisions about you."]]
}, W = {
lv: [["Pārzinis", "{co}. Saziņai par datiem: {ct}."], ["Kādus datus lietotne krāj", "Vārds, darba dienas sākums, beigas un pārtraukumi, prombūtnes veids, auto, pie kuriem strādājat, darba ilgums, pauzes, lūgumi pēc papildu laika un pievienotās fotogrāfijas. Atrašanās vietu lietotne neseko."], ["Kāpēc un uz kāda pamata", "Precīza darba laika uzskaite un algas aprēķins: juridisks pienākums (Darba likuma 137. pants, Datu regulas 6. panta 1. punkta c apakšpunkts). Darbu plānošana un kvalitātes pārbaude: uzņēmuma leģitīmās intereses (f apakšpunkts)."], ["Kas datus redz", "Savu uzskaiti redzat jūs. Visu darbinieku datus redz vadītājs, algas aprēķinam tos saņem grāmatvedis. Citi meistari redz tikai to, kurš strādā pie auto. Valsts iestādēm datus dod, ja to prasa likums."], ["Cik ilgi glabājam", "Darba laika uzskaiti kopā ar algu dokumentiem 10 gadus. Auto fotogrāfijas līdz 2 gadiem pēc auto nodošanas."], ["Vai lietotne lemj par jums", "Nē. Lietotne rāda laiku, bet lēmumus pieņem cilvēks."], ["Jūsu tiesības", "Varat pārbaudīt savu darba laika uzskaiti, lūgt to labot, saņemt kopiju, lūgt dzēšanu, ja likums neliek datus glabāt, un iebilst pret apstrādi. Sūdzību var iesniegt Datu valsts inspekcijā (dvi.gov.lv)."]],
ru: [["Кто отвечает за данные", "{co}. По вопросам о данных: {ct}."], ["Какие данные собирает приложение", "Имя, начало, конец и перерывы рабочего дня, вид отсутствия, авто, над которыми вы работаете, длительность работы, паузы, просьбы о дополнительном времени и приложенные фотографии. Местоположение приложение не отслеживает."], ["Зачем и на каком основании", "Точный учёт рабочего времени и расчёт зарплаты: юридическая обязанность (ст. 137 закона о труде, ст. 6, п. 1 c регламента GDPR). Планирование работ и проверка качества: законные интересы фирмы (п. 1 f)."], ["Кто видит данные", "Свой табель видите вы. Данные всех работников видит руководитель, для расчёта зарплаты их получает бухгалтер. Другие мастера видят только, кто работает с авто. Государственным учреждениям данные дают, если этого требует закон."], ["Сколько храним", "Табель вместе с зарплатными документами 10 лет. Фотографии авто до 2 лет после выдачи."], ["Решает ли приложение что-то о вас", "Нет. Приложение показывает время, а решения принимает человек."], ["Ваши права", "Вы можете проверить свой табель, попросить его исправить, получить копию, попросить удалить данные, если закон не требует их хранить, и возразить против обработки. Жалобу можно подать в Государственную инспекцию данных (dvi.gov.lv)."]],
en: [["Controller", "{co}. Contact for data matters: {ct}."], ["What data the app collects", "Name, start, end and breaks of the workday, type of absence, cars you work on, job duration, pauses, requests for extra time and attached photos. The app does not track your location."], ["Why and on what basis", "Accurate working time records and pay calculation: legal obligation (Labour Law s. 137, GDPR Article 6(1)(c)). Planning work and checking quality: the company's legitimate interests (6(1)(f))."], ["Who sees the data", "You see your own record. The manager sees all workers' data, and the accountant receives it to calculate pay. Other workers only see who works on a car. Public authorities receive data where the law requires it."], ["How long we keep it", "Time records together with pay documents for 10 years. Car photos for up to 2 years after hand-over."], ["Does the app decide about you", "No. The app shows time; people make the decisions."], ["Your rights", "You can check your time record, ask for it to be corrected, get a copy, ask for deletion where the law does not require keeping the data, and object to processing. You can complain to the Data State Inspectorate (dvi.gov.lv)."]]
};
K.forEach(function (k) { window.LANG[k].pvC = C[k]; window.LANG[k].pvW = W[k]; });
})();

# Teknisk motivering: Säkerhet

## Beslut

Säkerhetskontrollen bör vara ett tvingande krav i CI/CD-pipelinen eftersom den säkerställer att applikationen verifieras i en realistisk körmiljö innan driftsättning, vilket är avgörande för att förhindra att osäker kod når produktion.    

## Vad den stoppar och vad den släpper igenom
Röd körning: https://github.com/Snudde/utpost/actions/runs/44063209144/job/133970125282

Säkerhetskontrollen stoppade PR. Den hittade tre allvarliga sårbarheter i paket som appen använder. En av dem gjorde det möjligt att överbelasta vårt API så att appen slutar svara. Eftersom kontrollen blev röd byggdes och deployades ingenting. Vi uppdaterade paketen, och nästa körning blev grön. 

## Alternativet vi valde bort
Alternativet var att köra säkerhetsjobbet på varje pull request (PR) men enbart som en varning, och endast låta det blockera vid produktionssättning. Fördelen med det hade varit snabbare testcykler mot staging. Vi valde dock bort det eftersom en sårbarhet som upptäcks sent i processen är betydligt dyrare och krångligare att åtgärda – då har koden redan mergats och resten av teamet har hunnit bygga vidare på den.

## Priset
Kostnaden är längre körtider i pipelinen, eftersom säkerhetsjobbet är det mest tidskrävande steget. I en skarp företagsmiljö hade det varit rimligt att endast ha säkerhetskontrollen som ett tvingande krav inför produktion, men inte inför staging, för att ge utvecklare snabbare feedback under testfasen. Inför en faktisk produktionssättning måste däremot samtliga kontroller alltid gå igenom. 

## Vad som hade fått mig att byta
Vi hade omprövat beslutet om kontrollen skapade mer friktion än nytta. Det skulle exempelvis kunna hända om verktyg som Trivy genererar för mycket administrativt merarbete kring ständiga versionsuppdateringar, eller om körtiden blir så pass lång att den bromsar utvecklingstakten. I ett sådant läge hade vi behövt se över vilka delar av skanningen som kan skalas ner eller flyttas.

## Dokumentationen jag läste
Sida 1 (Trivy): https://trivy.dev/docs/latest/target/filesystem/
Sida 2 (Zap): https://www.zaproxy.org/docs/docker/baseline-scan/
Läst: 17/11-2026

Trivys sida visar att Trivy söker efter sårbarheter i paketen utifrån filen package-lock.json. Därför måste den filen alltid finnas med i repot. Sidan visar också att Trivy som standard söker efter både sårbarheter och hemligheter, till exempel lösenord som råkat hamna i koden. Det räcker för oss, så vi har inte slagit på fler skanningar.

ZAP:s sida visar att baslinjeskanningen bara tittar på appen och inte försöker attackera den, och att den brukar vara klar på några minuter. Därför fungerar den bra i vår pipeline. Som standard ger ZAP bara varningar. För att jobbet ska kunna bli rött måste man själv bestämma vilka regler som ska stoppa. Det har vi gjort i filen .zap/rules.tsv.

# Vad den ej säger
Ingen av sidorna säger vilka regler eller vilka nivåer som är rimliga att stoppa på för ett projekt som vårt. Trivys sida säger inte heller hur paket som bara används under utveckling hanteras. Det fick vi bestämma själva.


## Underskrift
Benjamin Klingberg, 12/12-2026

Jag har skrivit det här själv och kan försvara det muntligt.
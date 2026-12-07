const scenes=[
['Samodzielność','„Dostaniesz wolną rękę w budowaniu zespołu”.','„Czy będę mieć pełną autonomię?”','„Mamy dwie dobre osoby na jedno miejsce. Każde z nas wybiera inną. Kto podejmuje decyzję?”','„Tak, szukamy kogoś samodzielnego”.','„Pierwsze trzy osoby wybiorę ja jako założycielka. Potem decyzje przechodzą do ciebie”.','Ustalcie, kto ma ostatnie słowo przy pierwszych rekrutacjach.'],
['Tempo pracy','„Przed premierą wszyscy dajemy z siebie więcej”.','„Czy dbacie o równowagę między pracą i życiem prywatnym?”','„Jak wyglądał ostatni tydzień przed premierą? Co zrobiliście, gdy zabrakło czasu?”','„Oczywiście, to dla nas ważne”.','„Dwa wieczory pracowaliśmy do późna. W piątek przesunęliśmy premierę. Za długo zwlekaliśmy z tą decyzją”.','Ustalcie, kto może ograniczyć zakres prac, zanim zespół zostanie po godzinach.'],
['Odważna opinia','„Chcę pracować z kimś, kto umie mi się sprzeciwić”.','„Czy mogę otwarcie mówić, co myślę?”','„Kiedy ostatnio ktoś z zespołu przekonał cię do zmiany decyzji?”','„Tak, zawsze możesz przyjść i porozmawiać”.','„Wczoraj inżynierka zakwestionowała mój plan. Najpierw ją przerwałem. Potem wróciłem do niej i razem zmieniliśmy termin”.','Porozmawiajcie o tym, jak wrócicie do sprawy, jeśli pierwsza rozmowa pójdzie źle.']];
const qs=[['Co chcesz osiągnąć?','Obsadzić jedno stanowisko','Zbudować zespół','Uporządkować sposób pracy'],['Na jak długo potrzebujesz wsparcia?','Na stałe','Na czas projektu','Jeszcze nie wiem'],['Co dziś najbardziej przeszkadza?','Trudno dotrzeć do właściwych osób','Brakuje czasu na rekrutację','Nie ma zgody co do zakresu roli'],['Kiedy potrzebujesz pierwszego efektu?','W ciągu kilku tygodni','W tym kwartale','Termin jest elastyczny'],['Po czym poznasz, że się udało?','Nowa osoba samodzielnie prowadzi obszar','Zespół jest gotowy do działania','Proces działa bez pomocy z zewnątrz']];

const questions=[qs,[['What is your goal?','Fill one role','Build a team','Improve how we work'],['How long do you need support?','Permanently','For a project','Not sure yet'],['What is getting in the way?','Reaching the right people','Limited hiring capacity','Unclear responsibilities'],['When do you need the first results?','Within weeks','This quarter','Flexible timing'],['What would success look like?','One person takes ownership','A team ready to deliver','A process that works without outside help']]];
const dialogues=[scenes,[['Autonomy','“You’ll have a free hand building your team.”','“Will I have full autonomy?”','“We have two strong candidates and disagree on who to hire. Who decides?”','“Yes, we want someone independent.”','“As founder, I’ll choose the first three hires. After that it’s your call.”','Agree on who makes the first hiring decisions.'],['Workload','“Before a launch we all go the extra mile.”','“Do you care about work-life balance?”','“How did the last launch week go? What happened when time ran short?”','“Definitely. It matters to us.”','“We worked late twice and finally delayed the launch on Friday. We waited too long.”','Agree on who can reduce the scope before people work late.'],['Speaking up','“I want someone who will challenge me.”','“Can I speak freely?”','“When did a colleague last change your mind?”','“Of course. My door is open.”','“Yesterday an engineer challenged my plan. I interrupted her, then went back and we revised the deadline together.”','Discuss how to reopen a conversation that went badly.']]];
const storyPL=[
['„Daliśmy Marcie zespół. Liczyliśmy, że rozwinie sprzedaż z ludźmi, którzy już tu są”.','„Miałam zbudować zespół. Dopiero po podpisaniu umowy dowiedziałam się, że w tym roku nie ma budżetu na rekrutację”.','Co się rozminęło?','Firma obiecywała zarządzanie istniejącym zespołem. Marta usłyszała zgodę na zatrudnienie nowych osób.'],
['„Będziesz mieć własny zespół i dużą swobodę działania”.','„Świetnie. W poprzedniej firmie sama dobierałam ludzi i chciałabym to powtórzyć”.','Pytanie, którego zabrakło','Jeśli w pierwszym miesiącu znajdę dwie odpowiednie osoby, czy będę mogła złożyć im ofertę? Kto zatwierdzi koszt?'],
['„Do końca roku mamy zamrożone etaty. Możesz zmienić podział klientów. W styczniu zarząd rozpatrzy wniosek o dwa stanowiska”.','„Dla mnie te etaty są warunkiem zmiany. Wróćmy do rozmowy po decyzji zarządu”.','Co zmieniła jedna rozmowa?','Obie strony mogą poczekać na decyzję o budżecie. Marta wie, co firma może jej dziś obiecać, a firma wie, co musiałaby zmienić.']];
const storyEN=[
['“We gave Marta a team. We expected her to grow sales with the people we already had.”','“I joined to build a team. Only after signing did I learn there was no hiring budget this year.”','Where did expectations diverge?','The company meant leading an existing team. Marta heard permission to hire.'],
['“You’ll have your own team and plenty of freedom.”','“Great. I chose my team in my last role and I’d love to do that again.”','The missing question','If I find two great people in month one, can I make them offers? Who approves the cost?'],
['“Hiring is frozen until year-end. You can reassign accounts. In January the board will consider two new positions.”','“Those hires are essential for me. Let’s talk again once the board has decided.”','What changed?','Both sides can wait for a budget decision. Marta knows what the company can promise today and the company knows what would need to change.']];

const storyChoices = [
  [
    {
      question: 'Czy będę mieć swobodę w budowaniu zespołu?',
      dialogue: [
        '„Tak. Będziesz samodzielnie ustalać priorytety i dzielić klientów między ludzi”.',
        '„Skoro dostanę taką swobodę, zakładam, że będę mogła też dobrać ludzi do zespołu”.',
        'Nadal brakuje ustalenia',
        'Firma mówi o swobodzie zarządzania obecnym zespołem. Marta nadal zakłada, że może zatrudniać. O budżecie i prawie do składania ofert jeszcze nie rozmawiały.'
      ],
      signal: 'Dwa znaczenia „własnego zespołu”'
    },
    {
      question: 'Jeśli znajdę dwie osoby w pierwszym miesiącu, kto zatwierdzi etaty i kiedy mogę złożyć oferty?',
      dialogue: storyPL[2],
      signal: 'Decyzja o budżecie'
    }
  ],
  [
    {
      question: 'Will I have the freedom to build my own team?',
      dialogue: [
        '“Yes. You can set priorities and assign accounts as you see fit.”',
        '“With that freedom, I assume I’ll be able to choose who joins the team as well.”',
        'What still needs to be agreed',
        'The employer is talking about managing the existing team. Marta still assumes she can hire. They haven’t discussed the budget or who can make offers.'
      ],
      signal: 'Two meanings of “your own team”'
    },
    {
      question: 'If I find two people in my first month, who approves the headcount and when can I make offers?',
      dialogue: storyEN[2],
      signal: 'Budget decision'
    }
  ]
];

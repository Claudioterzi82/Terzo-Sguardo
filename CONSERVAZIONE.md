# Come consultare l’archivio

**Terzo Sguardo · 28 dicembre 2026**

La raccolta conserva 1663 file del giornale e 55 elementi di produzione dello speciale su Cuba. In totale sono 585919574 byte. I percorsi mantengono la struttura originale delle pagine. Testi, immagini e registrazioni sono nella versione di riferimento, senza ricompressione.

| Contenuto | Dove trovarlo |
| --- | --- |
| Edizione italiana e risorse condivise | [public](public) |
| Altre edizioni | [Spagnolo](public/es) · [Francese](public/fr) · [Inglese](public/en) · [Russo](public/ru) |
| Registrazioni degli articoli su Cuba | [Audio](public/ascolto/cuba28) |
| Satira | [Video](public/video/papi-son-bombas) |
| Materiali del notiziario, grafica e rubrica | [Speciale](speciale-cuba) |
| Preparazione delle pagine | [Sorgenti](scripts/cuba28) |

## Controllo locale

Dopo aver clonato il repository, dalla radice eseguire `python verifica.py`. Il controllo confronta dimensione e impronta SHA-256 dei file con [l’indice del giornale](indice.json) e [l’elenco degli elementi di produzione](speciale-cuba.json). Non è richiesta una connessione.

Per leggere la parte statica, dalla radice eseguire `python -m http.server 8080 --bind 127.0.0.1 --directory public` e aprire [la copia locale](http://127.0.0.1:8080/). Per i servizi in diretta è necessaria una connessione. Le risorse fornite da siti esterni dipendono dai loro gestori.

## Confini della raccolta

L’archivio fotografa i file pubblici inventariati. I contenuti in diretta, le nuove edizioni generate dopo la raccolta e i flussi di emittenti esterne possono cambiare. Nell’archivio della rubrica è presente la prima edizione. La rubrica appare sul giornale, mentre la pagina dell’associazione ospita il notiziario.

Sono esclusi gli strumenti privati dello studio e di pubblicazione, le credenziali, le configurazioni operative, le statistiche di lettura e la corrispondenza. La consultazione pubblica di questo archivio non trasferisce diritti di riutilizzo sui materiali.

## Un confronto tra Cuba e Ucraina

L’[intervista ad Alessandro Barbero](https://www.ilfattoquotidiano.it/2026/09/11/barbero-travaglio-ucraina-russia-riarmo-notizie/8504495/) si è tenuta l’11 settembre 2026 alla Versiliana. La scheda di archivio nella versione 17 del notiziario presenta un esempio ipotetico discusso dallo storico con Marco Travaglio.

- [Il contesto, da 23:10](https://www.youtube.com/watch?v=iu1xrqhYgIg&t=1390s)
- [Cuba e la Florida, da 23:34](https://www.youtube.com/watch?v=iu1xrqhYgIg&t=1414s)
- [Mosca e Kyiv, da 24:03](https://www.youtube.com/watch?v=iu1xrqhYgIg&t=1443s)
- [Profilo dello storico, Editori Laterza](https://www.laterza.it/autore/?idautore=749)

Le sintesi in cinque lingue sono conservate nella sorgente del notiziario. Il filmato italiano rimane presso l’editore originale. L’archivio contiene i riferimenti alla fonte.

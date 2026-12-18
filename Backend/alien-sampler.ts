

enum sample_status{
    Quarantined = "Cuarantenada",
    Scanning = "Escaneada",
    Cataloged = "Catalogada",
    Decommissioned = "Decomisionada"
}

enum sample_property{
    Radioactive = "Radioactiva",
    Organic = "Organica",
    Crystalline = "Crystalina",
    Volatile = "Volatil"
}

enum sample_local{
    CraterNorth = "Cráter Norte",
    SubsoilAlpha = "Subsuelo Alpha",
    AbyssalZone = "Zona Abisal"
}

function random_date(start: Date, end: Date): Date{
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function sample_code_generator(sample: { status: sample_status; property: sample_property; local: sample_local }): string{
    let sCode = "";
    let pCode = "";
    let lCode = "";
    let ucode = Math.floor(Math.random() * (9999 - 1000 + 1) + 1000).toString();
    
    switch(sample.status){
        case sample_status.Quarantined:
            sCode = "Q";
            break;
        case sample_status.Scanning:
            sCode = "S";
            break;
        case sample_status.Cataloged:
            sCode = "C";
            break;
        case sample_status.Decommissioned:
            sCode = "D";
            break;
    }

    switch(sample.property){
        case sample_property.Radioactive:
            pCode = "R";
            break;
        case sample_property.Organic:
            pCode = "O";
            break;
        case sample_property.Crystalline:
            pCode = "C";
            break;
        case sample_property.Volatile:
            pCode = "V";
            break;
    }

    switch(sample.local){
        case sample_local.CraterNorth:
            lCode = "01";
            break;
        case sample_local.SubsoilAlpha:
            lCode = "02";
            break;
        case sample_local.AbyssalZone:
            lCode = "03";
            break;
    }

    return `${sCode}-${pCode}-${lCode}-${ucode}`;
}

function title_and_description_generator(sample: { status: sample_status; property: sample_property; local: sample_local; date: Date; code: string }): { title: string; description: string }{
    
    let title = "Muestra " + sample.property + " " + sample.status + " " + sample.code;

    let description = "En " + sample.date.toLocaleDateString() + ", Esta es una muestra geologica extraida de";

    switch(sample.local){
        case sample_local.CraterNorth:
            description += "l Cráter Norte. ";
            break;
        case sample_local.SubsoilAlpha:
            description += "l Subsuelo Alpha. ";
            break;
        case sample_local.AbyssalZone:
            description += " la Zona Abisal. ";
            break;
    }

    description += "Parece ser ";

    switch(sample.property){
        case sample_property.Radioactive:
            description += "radiactiva, ";
            break;
        case sample_property.Organic:
            description += "orgánica, ";
            break;
        case sample_property.Crystalline:
            description += "cristalina, ";
            break;
        case sample_property.Volatile:
            description += "volátil, ";
            break;
    }

    description += "y actualmente, esta ";

    switch(sample.status){
        case sample_status.Quarantined:
            description += "en Cuarentena.";
            break;
        case sample_status.Scanning:
            description += "siendo Escaneada.";
            break;
        case sample_status.Cataloged:
            description += "siendo Catalogada";
            break;
        case sample_status.Decommissioned:
            description += "siendo Decomisionada.";
            break;
    }

    description += " Su código de muestra es: " + sample.code + ".";

    return { title, description };
}

function log_sample(sample: { status: sample_status; property: sample_property; local: sample_local;}): [string, string, string, sample_status, sample_property, sample_local, Date]{

    let date = random_date(new Date(457, 0, 1), new Date(985, 11, 31));
    const code = sample_code_generator(sample);
    const { title, description } = title_and_description_generator({ ...sample, date, code });

    return [code, title, description, sample.status, sample.property, sample.local, date];
}

function save_logs(logs: [string, string, string, sample_status, sample_property, sample_local, Date][]): void{
    const fs = require('fs');
    const path = require('path');

    const logFilePath = path.join(__dirname, 'sample_logs.json');

    fs.writeFileSync(logFilePath, JSON.stringify(logs, null, 2), 'utf-8');
}
enum atkType {
    Light = "Light",
    Heavy = "Heavy",
    Special = "Special",
}

enum atkDmg{
    Light = 5,
    Heavy = 10,
    Special = 20,
}

function* attackSim(atkamt: number): IterableIterator<string>{
    let combo = 0;
    let critrate = 0.15; let nocrit = 0;
    let lightodds = 0.9; let hvyodds = 0.75;
    
    for(let i = 0; i < atkamt; i++){
        let atkselect = Math.floor(Math.random() * (3 - 1 + 1) + 1);
        let atkchance = Math.random();
        let hit = 0; let dmg = 0;
        let dmgresult = "Se uso un ";
        switch (atkselect){
            case 1:
                dmgresult = dmgresult + "ataque basico que ";
                if(atkchance >= lightodds){
                    dmgresult = dmgresult + "falla, ";
                    dmg = 0;
                    combo = 0;
                }else{
                    dmgresult = dmgresult + "acierta, ";
                    dmg = atkDmg.Light * (1 + (combo * 0.05));
                    if (combo < 5) combo++
                    hit = 1;
                }
                break;
            case 2:
                dmgresult = dmgresult + "ataque pesado que ";
                if(atkchance >= hvyodds){
                    dmgresult = dmgresult + "falla, ";
                    dmg = 0;
                    combo = 0;
                }else{
                    dmgresult = dmgresult + "acierta, ";
                    dmg = atkDmg.Heavy * (1 + (combo * 0.05));
                    combo = 0;
                    hit = 1;
                }
                break;
            case 3:
                dmgresult = dmgresult + "ataque especial que ";
                if(combo < 3){
                    dmgresult = dmgresult + "falla, ";
                    dmg = 0;
                    combo = 0;
                }else{
                    dmgresult = dmgresult + "acierta, ";
                    dmg = atkDmg.Special * (1 + (combo * 0.05));
                    hit = 1;
                }
                break;
        }
        if (atkchance <= critrate && hit === 1){
            dmg *= 2;
            nocrit = 0;
            critrate = 0.15;
            dmgresult = "Critico! " + dmgresult;
        }else if (hit === 1){
            nocrit++;
        }
        if (nocrit >= 4){
            critrate += 0.15;
        }

        dmgresult = dmgresult + "dando un total de " + dmg + " Dano!";
        yield dmgresult;
    }
    return;
}

const times = 100;
for (const result of attackSim(times)){
    console.log(result)
}
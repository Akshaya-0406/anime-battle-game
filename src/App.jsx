import React, { useState, useEffect, useRef } from "react";
import styled, { createGlobalStyle } from "styled-components";
import { motion } from "framer-motion";
import { Howl, Howler } from "howler";
import { CHARACTERS, getRandomInt } from "./data";

// Assets
import bgm from "./assets/bgm.mp3";
import attackSfx from "./assets/attack.mp3";
import victorySfx from "./assets/victory.mp3";
import defeatSfx from "./assets/defeat.mp3";
import narutoSpec from "./assets/naruto-special.mp3";
import sasukeSpec from "./assets/sasuke-special.mp3";
import gokuSpec from "./assets/goku-special.mp3";
import tanjiroSpec from "./assets/tanjiro-special.mp3";

const specialSoundMap = {
  "Naruto": narutoSpec,
  "Sasuke": sasukeSpec,
  "Goku": gokuSpec,
  "Tanjiro": tanjiroSpec
};

const Global = createGlobalStyle`
  body { margin: 0; font-family: 'Montserrat', sans-serif; background: #12151b; color: #fff;}
`;

const Wrap = styled.div`
  min-height: 100vh;
  padding: 2rem 0;
  display: flex; flex-direction: column; align-items: center;
  background: linear-gradient(120deg, #1e2030 0%, #232b3b 100%);
`;

const Title = styled.h1`
  letter-spacing: 1.5px;
  color: #8deeee;
  font-size: 2.4rem;
  margin-bottom: 1rem;
  font-family: 'Bebas Neue', cursive, sans-serif;
  text-shadow: 3px 3px 2px #183f52a8;
`;

const CardGrid = styled.div`
  display: flex;
  gap: 2rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 1.5rem;
`;

const CharCard = styled(motion.button)`
  padding: 2rem;
  background: ${({color}) => color+'44'};
  border: 3px solid ${({color}) => color};
  border-radius: 1.5rem;
  color: #fff;
  font-size: 2rem;
  min-width: 140px;
  outline: none;
  cursor: pointer;
  box-shadow: 0 4px 12px #131c2e78;
  transition: transform .12s;
  &:hover { transform: scale(1.06); background: ${({color}) => color+'33'}; }
`;

const BattleArena = styled.div`
  background: #15161b;
  border: 2px solid #282844;
  border-radius: 2rem;
  margin: 2rem 0;
  max-width: 480px;
  width: 100%;
  padding: 1.5rem 1rem 2rem;
`;

const NameBar = styled.div`
  color: ${({color}) => color};
  background: ${({color}) => color+'18'};
  border-radius: .8rem;
  font-weight: 700;
  font-size: 1.1rem;
  padding: .4rem 1rem;
  margin-bottom: .2rem;
  text-align: left;
`;

const HealthBarWrap = styled.div`
  background: #232442;
  border-radius: 1rem;
  margin-bottom: .7rem;
  height: 22px;
`;

const HealthBar = styled.div`
  height: 100%;
  border-radius: 1rem;
  background: linear-gradient(90deg, ${props => props.color}, #343eed);
  width: ${props => props.hp}%;
  transition: width .45s cubic-bezier(.7,-0.12,.13,.95);
`;

const CharacterSprite = styled(motion.div)`
  font-size: 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: .4rem;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 1.2rem;
  margin: 1.5rem 0 0;
  justify-content: center;
`;

const GameButton = styled.button`
  font-size: 1.03rem;
  color: #fff;
  font-weight: 600;
  background: ${({bg})=>bg||"#494eaa"};
  border: none;
  outline: none;
  border-radius: .7em;
  padding: .7em 1.5em;
  cursor: pointer;
  transition: background .16s;
  opacity: ${props => props.disabled ? 0.7 : 1 };
  &:hover { background: #1a253d; }
`;

const BattleLogBox = styled.div`
  background: #20213c;
  border-radius: 1em;
  padding: 1em;
  min-height: 78px;
  max-height: 160px;
  overflow-y: auto;
  margin-top: 1.1em;
  font-size: 1em;
`;

function playSfx(src, volume=1) {
  const s = new Howl({src:[src], volume});
  s.play();
}

function useBackgroundMusic(loopSrc) {
  const sound = useRef();
  useEffect(() => {
    sound.current = new Howl({src: [loopSrc], loop: true, volume: 0.16});
    sound.current.play();
    return () => sound.current.stop();
  }, [loopSrc]);
}

function pickRandomEnemy(playerChar) {
  let options = CHARACTERS.filter(c => c.name !== playerChar.name);
  return options[getRandomInt(0, options.length-1)];
}

export default function App() {
  const [player, setPlayer] = useState(null);
  const [enemy, setEnemy] = useState(null);
  const [game, setGame] = useState({playerHP:100, enemyHP:100, turn: "player", over:false, winner:"", specialUsed:false, log:[]});

  // Play background music once in-game
  useBackgroundMusic(bgm);

  useEffect(() => {
    // Detect win/lose
    if (!game.over && (game.playerHP <= 0 || game.enemyHP <= 0)) {
      let winner = game.playerHP <= 0 ? enemy.name : player.name;
      setGame(g => ({...g, over: true, winner, playerHP: Math.max(g.playerHP, 0), enemyHP: Math.max(g.enemyHP, 0)}));
      setTimeout(() => {
        playSfx(game.playerHP <= 0 ? defeatSfx : victorySfx, 0.5);
      }, 700);
    }
  }, [game.playerHP, game.enemyHP, game.over, enemy, player]);

  function chooseChar(ch) {
    setPlayer(ch);
    let foe = pickRandomEnemy(ch);
    setEnemy(foe);
    setGame({playerHP:100, enemyHP:100, turn: "player", over: false, winner:"", specialUsed:false, log:[]});
  }

  function logMsg(msg) {
    setGame(g => ({...g, log:[...g.log, msg]}));
  }

  // Attack handler
  function doAttack(type="normal") {
    if (game.over || !player || !enemy) return;
    let playerDmg = type==="normal"
      ? getRandomInt(5, 15)
      : getRandomInt(30, 40);
    let enemyDmg = getRandomInt(5, 15);

    let nextPlayerHP = Math.max(game.playerHP - (game.turn==="enemy" ? enemyDmg : 0), 0);
    let nextEnemyHP = Math.max(game.enemyHP - (game.turn==="player" ? playerDmg : 0), 0);

    // Sound
    if(type==="special") {
      playSfx(specialSoundMap[player.name], 0.9);
      logMsg(`${player.name} used <span style="color:${player.color}">${player.special}</span>! 🔥 (-${playerDmg})`);
    } else {
      playSfx(attackSfx, 0.6);
      logMsg(`${player.name} attacked! (-${playerDmg})`);
    }
    if (game.turn==="enemy") {
      playSfx(attackSfx, 0.55);
      logMsg(`${enemy.name} counterattacks! (-${enemyDmg})`);
    }

    setGame(g=>({
      ...g,
      playerHP: nextPlayerHP,
      enemyHP: nextEnemyHP,
      turn: g.turn==="player" ? "enemy" : "player",
      specialUsed: g.specialUsed || (type==="special")
    }));

    // If enemy's turn, do a short delay then enemy attacks
    if (game.turn==="player" && !game.over) {
      setTimeout(() => {
        setGame(g=>({...g, turn: "enemy"}));
        setTimeout(() => doAttack(), 600);
      }, 800);
    }
  }

  function handleAttack() { if(game.turn==="player" && !game.over) doAttack("normal"); }
  function handleSpecial() { if(game.turn==="player" && !game.specialUsed && !game.over) doAttack("special"); }
  function resetGame() { setPlayer(null); setEnemy(null); setGame({playerHP:100, enemyHP:100, turn: "player", over:false, winner:"", specialUsed:false, log:[]}); }

  return (
    <Wrap>
      <Global/>
      <Title>Anime Battle Game ⚔</Title>
      {!player ? (
        <>
          <h3>Choose your Fighter:</h3>
          <CardGrid>
          {CHARACTERS.map((ch, i) => (
            <CharCard
              key={i}
              color={ch.color}
              onClick={()=>chooseChar(ch)}
              whileTap={{scale: .95}}>
              <div style={{fontSize: "2.3rem", marginBottom: ".6rem"}}>{ch.avatar}</div>
              <strong style={{fontSize:"1.2rem"}}>{ch.name}</strong>
              <div style={{color:ch.color, marginBottom: ".5em"}}>{ch.special}</div>
            </CharCard>
          ))}
          </CardGrid>
        </>
      ) : (
        <BattleArena>
          <div style={{display:"flex", justifyContent:"space-between", gap:".8rem"}}>
            <div style={{flex:1}}>
              <NameBar color={player.color}>{player.name} (You)</NameBar>
              <HealthBarWrap>
                <HealthBar color={player.color} hp={game.playerHP}/>
              </HealthBarWrap>
              <CharacterSprite
                animate={
                  game.turn==="player"&&!game.over
                    ? { scale: [1, 1.11, 1, 1.09, 1] }
                    : { scale: 1 }
                }
                transition={{duration: .8, repeat: Infinity}}
              >{player.avatar}</CharacterSprite>
            </div>
            <div style={{flex:1, textAlign: "right"}}>
              <NameBar color={enemy.color}>{enemy.name} (Enemy)</NameBar>
              <HealthBarWrap>
                <HealthBar color={enemy.color} hp={game.enemyHP}/>
              </HealthBarWrap>
              <CharacterSprite
                animate={
                  game.turn==="enemy"&&!game.over
                    ? { scale: [1, 1.11, 1, .97, 1] }
                    : { scale: 1 }
                }
                transition={{duration: .8, repeat: Infinity}}
              >{enemy.avatar}</CharacterSprite>
            </div>
          </div>

          {game.over ? (
          <div style={{textAlign:"center", marginTop:"1.2rem", fontSize: "1.25rem"}}>
            <b style={{color: game.playerHP<=0 ? "#ff5079" : "#33f05c"}}>
              {game.playerHP>0 ? "Victory! 🎉" : "Defeat... 😥"}
            </b><br/>
            <GameButton onClick={resetGame} bg="#546">Play again</GameButton>
          </div>
          ) : (
            <ButtonRow>
              <GameButton onClick={handleAttack} disabled={game.turn!=="player"} bg="#7999ee">
                Normal Attack
              </GameButton>
              <GameButton onClick={handleSpecial}
                disabled={!!game.specialUsed||game.turn!=="player"}
                bg={player.color}
              >Special: {player.special}</GameButton>
              <GameButton onClick={resetGame} bg="#444b6a">Reset</GameButton>
            </ButtonRow>
          )}
          <BattleLogBox>
            {game.log.map((txt, i) => (
              <div dangerouslySetInnerHTML={{__html: txt}} key={i}/>
            ))}
          </BattleLogBox>
        </BattleArena>
      )}
      <div style={{fontSize: ".89rem", marginTop: "2rem", color: "#dee8fa90"}}>
        React + Vite · Sound · Framer Motion Animations · {new Date().getFullYear()}
      </div>
    </Wrap>
  );
}


(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))a(r);new MutationObserver(r=>{for(const o of r)if(o.type==="childList")for(const c of o.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&a(c)}).observe(document,{childList:!0,subtree:!0});function t(r){const o={};return r.integrity&&(o.integrity=r.integrity),r.referrerPolicy&&(o.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?o.credentials="include":r.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function a(r){if(r.ep)return;r.ep=!0;const o=t(r);fetch(r.href,o)}})();const h="0xa1077a294dde1b09bb078844df40758a5d0f9a27",le="0x95b303987a60c71504d99aa1b13b4da07b0790ab",de="0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d",v="0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",ue="0xf6f8db0aba00007681f8faf16a0fda1c9b030b11",fe="0x57fde0a71132198bbec939b98976993d8d89d225",pe="0xefd766ccb38eaf1dfd701853bfce31359239f305",be="0x6b175474e89094c44da98b954eedeac495271d0f",me="0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07",he="0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f",Ee="0xb17d901469b9208b17d916112988a3fed19b5ca1",os="0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c",cs="0x0deed1486bc52aa0d3e6f8849cec5add6598a162",Y={popular:"Popular coins",bridged:"Bridged",stables:"Stables",memecoins:"Memecoins",forked:"Forked / other"},is=new Set([fe,pe,me,he,Ee,os].map(e=>e.toLowerCase())),ls=new Set([pe,me,he,cs,"0xeb6b7932da20c6d7b3a899d5887d86dfb09a6408"].map(e=>e.toLowerCase())),ds=new Set([h,le,de,v,ue].map(e=>e.toLowerCase())),z=[{address:be,symbol:"pDAI",name:"Forked DAI"},{address:"0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",symbol:"pWBTC",name:"Forked WBTC"},{address:"0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",symbol:"pWETH",name:"Forked WETH"},{address:"0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",symbol:"pUSDC",name:"Forked USDC"},{address:"0xdac17f958d2ee523a2206206994597c13d831ec7",symbol:"pUSDT",name:"Forked USDT"}],Q=new Set(z.map(e=>e.address.toLowerCase()));function us(e){return Q.has(e.toLowerCase())}function De(e,s){const t=e.toLowerCase(),a=s.toUpperCase();return ls.has(t)||["USDC","USDT","DAI","USDL","PXDC"].includes(a)?Q.has(t)||t===be?"forked":"stables":is.has(t)||a.startsWith("E")&&["EHEX","EUSDC","EUSDT","EWBTC"].includes(a)?"bridged":Q.has(t)?"forked":ds.has(t)?"popular":/[^\w]/.test(s)||s.length<=2?"memecoins":"popular"}const b={swap:"https://app.pulsex.com/",swapAlt:"https://piteas.io/",buy:"https://bridge.pulsechain.com/",hex:"https://go.hex.com/",scan:"https://scan.pulsechain.com/",launchpad:"https://launchpad.pulsechain.com/",validatorsStore:"https://validatorstore.com/",graffiti:"https://pulsechain-graffiti-leaderboard.vercel.app/",docsValidators:"https://gitlab.com/pulsechaincom/pulsechain-mainnet",mintPulseX:"https://app.pulsex.com/#/add/v2",mintPortal:"https://tokens.pulsex.com/",liberty:"https://gopulse.com/",dexChart:e=>`https://dexscreener.com/pulsechain/${e}`,scanToken:e=>`https://scan.pulsechain.com/token/${e}`,scanAddress:e=>`https://scan.pulsechain.com/address/${e}`,scanBlock:e=>`https://scan.pulsechain.com/block/${e}`};function Te(e,s){const t=e.toLowerCase();return t===v?"pHEX":t===fe?"eHEX":t===pe?"DAI":t===be?"pDAI":t===me?"eUSDC":t===he?"eUSDT":t===Ee?"eWBTC":s}function Be(){const e=location.hostname;return e==="127.0.0.1"||e==="localhost"||e==="[::1]"}function fs(e){const s=e.replace(/^\?/,"");return Be()?`/scan?${s}`:`https://api.scan.pulsechain.com/api?${s}`}function ps(e){const s=e.replace(/^\//,"");return Be()?`/scan-v2/${s}`:`https://api.scan.pulsechain.com/api/v2/${s}`}function J(e){return`/bropulse/${e.replace(/^\//,"")}`}const Z="bropulse.rpcUrl",E="https://rpc.pulsechain.com",ee=369;let se=null,_=null;async function ye(e){try{const s=await fetch(e,{cache:"no-store"});return s.ok&&(await s.json()).pulsechain?.find(r=>typeof r=="string"&&r.trim())?.trim()||null}catch{return null}}function bs(){return _||(_=(async()=>{se=await ye(J("rpc.local.json"))||await ye(J("rpc.json"))})()),_}function w(){try{const e=localStorage.getItem(Z)?.trim();if(e)return e}catch{}return se||E}function Fe(e){const s=e.trim();if(!s){try{localStorage.removeItem(Z)}catch{}return}if(!/^https?:\/\//i.test(s))throw new Error("RPC must start with http:// or https://");try{localStorage.setItem(Z,s)}catch{throw new Error("Could not save RPC in this browser")}}function ms(){Fe("")}async function S(e,s=[],t=w()){const a=await fetch(t,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:Date.now(),method:e,params:s})});if(!a.ok)throw new Error(`RPC HTTP ${a.status}`);const r=await a.json();if(r.error)throw new Error(r.error.message||`RPC error ${r.error.code}`);if(r.result===void 0)throw new Error("RPC returned no result");return r.result}async function hs(e=w()){try{const s=await S("eth_chainId",[],e),t=Number.parseInt(s,16);return Number.isFinite(t)?{ok:!0,chainId:t}:{ok:!1,error:"Bad chainId"}}catch(s){return{ok:!1,error:s instanceof Error?s.message:"RPC probe failed"}}}async function gs(e){return S("eth_getBalance",[e,"latest"])}function G(e){return e&&Number.parseInt(e,16)||0}async function ys(e=16){const s=w();try{const t=await S("eth_blockNumber",[],s),a=Number.parseInt(t,16);if(!Number.isFinite(a))throw new Error("Bad tip");const r=Array.from({length:e},(c,l)=>a-l).filter(c=>c>=0);return{blocks:await Promise.all(r.map(async c=>{const l=await S("eth_getBlockByNumber",[`0x${c.toString(16)}`,!1],s);return{number:G(l.number)||c,timestamp:G(l.timestamp),txCount:Array.isArray(l.transactions)?l.transactions.length:0,gasUsed:G(l.gasUsed),miner:l.miner||null}})),rpcUrl:s,at:Date.now()}}catch(t){return{blocks:[],rpcUrl:s,at:Date.now(),error:t instanceof Error?t.message:"Activity read failed"}}}async function Ne(e){const s=new URLSearchParams(e).toString(),t=await fetch(fs(s));if(!t.ok)throw new Error(`Blockscout ${t.status}`);return await t.json()}function ge(e,s){const t=Math.max(0,Math.min(36,s||18));if(!/^\d+$/.test(e)||e==="0")return 0;const a=e.padStart(t+1,"0"),r=a.slice(0,-t)||"0",o=a.slice(-t);return+`${r}.${o}`}async function vs(e){const s=await gs(e);return ge(s,18)}async function ks(e){const s=await Ne({module:"account",action:"balance",address:e}),t=typeof s.result=="string"?s.result:"0";return ge(t,18)}async function qe(e){const s=e.trim().toLowerCase();if(!/^0x[a-f0-9]{40}$/.test(s))throw new Error("Paste a PulseChain address (0x…)");let t=0,a="rpc",r;try{t=await vs(s)}catch(i){r=i instanceof Error?i.message:"RPC balance failed",t=await ks(s),a="scan"}const o=await Ne({module:"account",action:"tokenlist",address:s}),c=Array.isArray(o.result)?o.result:[],l=[];for(const i of c){const d=i,u=(d.contractAddress||d.contractaddress||"").toLowerCase();if(!u)continue;const m=Number(d.decimals??18),x=String(d.balance??"0"),L=ge(x,m);L>0&&l.push({address:u,symbol:d.symbol||"???",name:d.name||d.symbol||"Token",balance:L,decimals:m,raw:x})}return l.sort((i,d)=>d.balance-i.balance),{address:s,pls:t,tokens:l,plsSource:a,rpcError:r}}const He=[{address:"0xa1077a294dde1b09bb078844df40758a5d0f9a27",symbol:"WPLS",name:"Wrapped Pulse",section:"popular"},{address:"0x95b303987a60c71504d99aa1b13b4da07b0790ab",symbol:"PLSX",name:"PulseX",section:"popular"},{address:"0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d",symbol:"INC",name:"Incentive",section:"popular"},{address:"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",symbol:"pHEX",name:"HEX (Pulse)",section:"popular"},{address:"0x57fde0a71132198bbec939b98976993d8d89d225",symbol:"eHEX",name:"HEX from Ethereum",section:"bridged"},{address:"0xefd766ccb38eaf1dfd701853bfce31359239f305",symbol:"DAI",name:"DAI (bridged)",section:"stables"},{address:"0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07",symbol:"eUSDC",name:"USD Coin",section:"stables"},{address:"0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f",symbol:"eUSDT",name:"Tether USD",section:"stables"},{address:"0x0deed1486bc52aa0d3e6f8849cec5add6598a162",symbol:"USDL",name:"USDL",section:"stables"},{address:"0xeb6b7932da20c6d7b3a899d5887d86dfb09a6408",symbol:"PXDC",name:"PXDC",section:"stables"},{address:"0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c",symbol:"WETH",name:"Wrapped Ether",section:"bridged"},{address:"0xb17d901469b9208b17d916112988a3fed19b5ca1",symbol:"eWBTC",name:"Wrapped BTC",section:"bridged"},{address:"0x6b175474e89094c44da98b954eedeac495271d0f",symbol:"pDAI",name:"Forked DAI",section:"forked"},{address:"0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",symbol:"pWBTC",name:"Forked WBTC",section:"forked"},{address:"0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",symbol:"pWETH",name:"Forked WETH",section:"forked"},{address:"0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",symbol:"pUSDC",name:"Forked USDC",section:"forked"},{address:"0xdac17f958d2ee523a2206206994597c13d831ec7",symbol:"pUSDT",name:"Forked USDT",section:"forked"},{address:"0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6",symbol:"ATROPA",name:"Atropa",section:"memecoins"},{address:"0xd6c31ba0754c4383a41c0e9df042c62b5e918f6d",symbol:"BEAR",name:"Teddy Bear",section:"memecoins"},{address:"0xec4252e62c6de3d655ca9ce3afc12e553ebba274",symbol:"PUMP",name:"PUMP.tires",section:"memecoins"},{address:"0xe33a5ae21f93acec5cfc0b7b0fdbb65a0f0be5cc",symbol:"MOST",name:"MostWanted",section:"memecoins"},{address:"0xf6f8db0aba00007681f8faf16a0fda1c9b030b11",symbol:"PRVX",name:"ProveX",section:"popular"},{address:"0x1c81b4358246d3088ab4361ab755f3d8d4dd62d2",symbol:"Finvesta",name:"Finvesta",section:"popular"},{address:"0x463413c579d29c26d59a65312657dfce30d545a1",symbol:"TBILL",name:"Treasury Bill",section:"memecoins"},{address:"0x94534eeee131840b1c0f61847c572228bdfdde93",symbol:"pTGC",name:"The Grays Currency",section:"memecoins"},{address:"0x8da17db850315a34532108f0f5458fc0401525f6",symbol:"SOLIDX",name:"Solid X",section:"popular"},{address:"0x456548a9b56efbbd89ca0309edd17a9e20b04018",symbol:"UFO",name:"UFO",section:"memecoins"},{address:"0x042b48a98b37042d58bc8defeeb7ca4ec76e6106",symbol:"GAS",name:"GAS Money",section:"memecoins"},{address:"0xe35a842eb1edca4c710b6c1b1565ce7df13f5996",symbol:"BFF",name:"BFF",section:"memecoins"},{address:"0x770cfa2fb975e7bcaedde234d92c3858c517adca",symbol:"PRINT",name:"PDAI Printer",section:"memecoins"},{address:"0x2401e09ace92c689570a802138d6213486407b24",symbol:"5NOV",name:"5th of November",section:"memecoins"},{address:"0xbbea78397d4d4590882efcc4820f03074ab2ab29",symbol:"XUSD",name:"XUSD",section:"forked"}];function $s(){return He.map(e=>{const s=e.address.toLowerCase();return{address:s,symbol:Te(s,e.symbol),name:e.name,priceUsd:null,change:{},volumeUsd:null,liquidityUsd:null,marketCap:null,fdv:null,buys24h:null,sells24h:null,section:e.section??De(s,e.symbol),logoUrl:null,logoKey:null}})}const ws=["PLSX","HEX","INC","WPLS","ATROPA","BEAR","PUMP","MOST","UFO","SOLIDX","DAI","USDC","USDT","eHEX","pDAI","TBILL","PRVX","GAS","BFF","PRINT"],Ls=500,M={ATROPA:"0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6",ATR0PA:"0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6",HEX:"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",PHEX:"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39",EHEX:"0x57fde0a71132198bbec939b98976993d8d89d225",PLSX:"0x95b303987a60c71504d99aa1b13b4da07b0790ab",INC:"0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d",WPLS:"0xa1077a294dde1b09bb078844df40758a5d0f9a27",PRVX:"0xf6f8db0aba00007681f8faf16a0fda1c9b030b11"};function q(e){return e.toUpperCase().replace(/0/g,"O").replace(/[^A-Z0-9]/g,"")}function Oe(e,s,t){const a=e.toLowerCase(),r=q(s),o=M[r]||M[s.toUpperCase()];return!!(o&&a!==o||/atropa/i.test(t)&&a!==M.ATROPA)}function Cs(e,s){const t=s.toLowerCase(),a=e.filter(l=>(l.chainId||"").toLowerCase()==="pulsechain"),r=a.length?a:e,o=r.filter(l=>{const i=(l.baseToken?.address||"").toLowerCase(),d=(l.quoteToken?.address||"").toLowerCase();return i===t||d===t}),c=(o.length?o:r).slice();return c.sort((l,i)=>(i.liquidity?.usd||0)-(l.liquidity?.usd||0)),c[0]||null}async function xs(e){const s=new Map,t=[...new Set(e.map(a=>a.toLowerCase()))];for(let a=0;a<t.length;a+=30){const r=t.slice(a,a+30),o=await fetch(`https://api.dexscreener.com/latest/dex/tokens/${r.join(",")}`);if(!o.ok)throw new Error(`DexScreener ${o.status}`);const l=(await o.json()).pairs||[];for(const i of r){const d=Cs(l,i);d&&s.set(i,d)}}return s}async function Ss(){const e=new Map;return await Promise.all(ws.map(async s=>{try{const t=await fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(s)}`);if(!t.ok)return;const a=await t.json();for(const r of a.pairs||[]){if((r.chainId||"").toLowerCase()!=="pulsechain")continue;const o=(r.baseToken?.address||"").toLowerCase(),c=r.baseToken?.symbol||"",l=r.baseToken?.name||c,i=r.liquidity?.usd||0;if(!o||!c||i<Ls||Oe(o,c,l))continue;const d=q(s);if(d.length>=3&&q(c)!==d&&!q(l).includes(d))continue;const u=e.get(o);(!u||i>u.liq)&&e.set(o,{address:o,symbol:c,name:l,liq:i})}}catch{}})),[...e.values()].map(({address:s,symbol:t,name:a})=>({address:s,symbol:t,name:a}))}function As(e,s,t,a,r){const o=a?.baseToken?.address?.toLowerCase()===e,c=a?.quoteToken?.address?.toLowerCase()===e,l=o?a?.baseToken?.symbol:c?a?.quoteToken?.symbol:void 0,i=o?a?.baseToken?.name:c?a?.quoteToken?.name:void 0,d=Te(e,l||s),u=i||t,m=a?.priceUsd!=null?Number(a.priceUsd):null,x=typeof a?.info?.imageUrl=="string"&&a.info.imageUrl?a.info.imageUrl:null,L=o?a?.baseToken?.address||null:c&&a?.quoteToken?.address||null;return{address:e,symbol:d,name:u,priceUsd:Number.isFinite(m)?m:null,change:{m5:typeof a?.priceChange?.m5=="number"?a.priceChange.m5:null,h1:typeof a?.priceChange?.h1=="number"?a.priceChange.h1:null,h6:typeof a?.priceChange?.h6=="number"?a.priceChange.h6:null,h24:typeof a?.priceChange?.h24=="number"?a.priceChange.h24:null,d7:null,d30:null},volumeUsd:typeof a?.volume?.h24=="number"?a.volume.h24:null,liquidityUsd:typeof a?.liquidity?.usd=="number"?a.liquidity.usd:null,marketCap:typeof a?.marketCap=="number"?a.marketCap:null,fdv:typeof a?.fdv=="number"?a.fdv:null,buys24h:typeof a?.txns?.h24?.buys=="number"?a.txns.h24.buys:null,sells24h:typeof a?.txns?.h24?.sells=="number"?a.txns.h24.sells:null,section:r||De(e,d),logoUrl:x,logoKey:L}}async function Ps(){const e=He,s=await Ss(),t=new Map;for(const i of e)t.set(i.address.toLowerCase(),{address:i.address.toLowerCase(),symbol:i.symbol,name:i.name,section:i.section});for(const i of s){const d=i.address.toLowerCase();Oe(d,i.symbol,i.name)||t.has(d)||t.set(d,{address:d,symbol:i.symbol,name:i.name})}const a=[...t.values()],r=await xs(a.map(i=>i.address)),o=a.map(i=>As(i.address,i.symbol,i.name,r.get(i.address),i.section)),c=new Set,l=[];for(const i of o){const d=q(i.symbol),u=M[d];if(u){if(i.address.toLowerCase()!==u||c.has(d))continue;c.add(d)}l.push(i)}return l.sort((i,d)=>(d.liquidityUsd||0)-(i.liquidityUsd||0)),l}function B(e){if(!e)return null;const s=Number.parseInt(e,16);return Number.isFinite(s)?s:null}async function Us(){const e=w(),s={blockNumber:0,timestamp:null,gasUsed:null,gasLimit:null,txCount:null,peerCount:null,clientVersion:null,rpcUrl:e,at:Date.now()};try{const[t,a,r]=await Promise.all([S("eth_getBlockByNumber",["latest",!1],e),S("net_peerCount",[],e).catch(()=>null),S("web3_clientVersion",[],e).catch(()=>null)]);return{...s,blockNumber:B(t.number)??0,timestamp:B(t.timestamp),gasUsed:B(t.gasUsed),gasLimit:B(t.gasLimit),txCount:Array.isArray(t.transactions)?t.transactions.length:null,peerCount:a?B(a):null,clientVersion:r}}catch(t){return{...s,error:t instanceof Error?t.message:"Tip read failed"}}}const Es="https://ethereum-rpc.publicnode.com",Ds=21e3;function Ts(e){return Number(e)/1e9}async function ve(e,s){try{const t=await S("eth_gasPrice",[],s),a=BigInt(t),r=Ts(a),o=Number(a*BigInt(Ds))/1e18;return{label:e,gasPriceWei:a,gasPriceGwei:r,transferNative:o}}catch(t){return{label:e,gasPriceWei:0n,gasPriceGwei:NaN,transferNative:NaN,error:t instanceof Error?t.message:"gas read failed"}}}async function Bs(e){try{const s=await S("eth_blockNumber",[],e);return Number.parseInt(s,16)}catch{return null}}async function Fs(){const e=w(),[s,t,a]=await Promise.all([ve("PulseChain",e),ve("Ethereum",Es),Bs(e)]);let r=null;return Number.isFinite(s.gasPriceGwei)&&Number.isFinite(t.gasPriceGwei)&&s.gasPriceGwei>0&&(r=t.gasPriceGwei/s.gasPriceGwei),{pulse:s,eth:t,cheaperFactor:r,tipBlock:a,at:Date.now()}}const Ns="0x5c9302c9",qs="0xc3124525";function ke(e,s){const t=e.startsWith("0x")?e.slice(2):e,a=s*64,r=t.slice(a,a+64);return r.length<64?0n:BigInt("0x"+r)}function Hs(e){return Number(e)/1e8}async function $e(e){return S("eth_call",[{to:v,data:e},"latest"],w())}async function Os(){const e={address:v,lockedHearts:null,currentDay:null,at:Date.now()};try{const[s,t]=await Promise.all([$e(Ns),$e(qs)]);return{...e,currentDay:Number(ke(s,0)),lockedHearts:Hs(ke(t,0))}}catch(s){return{...e,error:s instanceof Error?s.message:"HEX locked read failed"}}}const Rs=[{symbol:"WPLS",address:h},{symbol:"PLSX",address:le},{symbol:"HEX",address:v},{symbol:"INC",address:de},{symbol:"PRVX",address:ue}],F=[{name:"poseidon",minUsd:1e6},{name:"whale",minUsd:1e5},{name:"shark",minUsd:1e4},{name:"dolphin",minUsd:1e3},{name:"squid",minUsd:100},{name:"turtle",minUsd:0}];function Ms(e,s){const t=Math.max(0,Math.min(36,s||18));if(!/^\d+$/.test(e)||e==="0")return 0;const a=e.padStart(t+1,"0"),r=a.slice(0,-t)||"0",o=a.slice(-t);return+`${r}.${o}`}async function Is(e){const s=await fetch(ps(`tokens/${e}/holders`));if(!s.ok)throw new Error(`Scan holders ${s.status}`);const t=await s.json();return(Array.isArray(t.items)?t.items:[]).map(r=>{const o=(r.address?.hash||"").toLowerCase(),c=String(r.value||"0"),l=Number(r.token?.decimals??(e===v.toLowerCase()?8:18));return{address:o,value:c,decimals:l}}).filter(r=>r.address)}function Xs(e){const s={poseidon:0,whale:0,shark:0,dolphin:0,squid:0,turtle:0};for(const t of e){const a=t.usd??0,r=F.find(o=>a>=o.minUsd)||F[F.length-1];s[r.name]+=1}return F.map(t=>({name:t.name,minUsd:t.minUsd,count:s[t.name]}))}function te(){return Rs.slice()}async function Vs(e,s,t){const a=e.toLowerCase();try{const o=(await Is(a)).map(c=>{const l=Ms(c.value,c.decimals),i=t!=null&&Number.isFinite(t)?l*t:null;return{address:c.address,balance:l,usd:i}});return{token:a,symbol:s,priceUsd:t,holders:o,buckets:Xs(o),at:Date.now()}}catch(r){return{token:a,symbol:s,priceUsd:t,holders:[],buckets:F.map(o=>({name:o.name,minUsd:o.minUsd,count:0})),at:Date.now(),error:r instanceof Error?r.message:"Leagues failed"}}}function f(e,s=2){if(e==null||!Number.isFinite(e))return"—";const t=Math.abs(e);return t>=1e9?`$${(e/1e9).toFixed(2)}B`:t>=1e6?`$${(e/1e6).toFixed(2)}M`:t>=1e3?`$${(e/1e3).toFixed(1)}K`:t>=1?`$${e.toFixed(s)}`:t>=.01?`$${e.toFixed(4)}`:t>=1e-6?`$${e.toPrecision(4)}`:`$${e.toExponential(2)}`}function g(e){if(e==null||!Number.isFinite(e))return"—";const s=Math.abs(e);return s>=1e9?`${(e/1e9).toFixed(2)}B`:s>=1e6?`${(e/1e6).toFixed(2)}M`:s>=1e3?`${(e/1e3).toFixed(2)}K`:s>=1?e.toFixed(4):s>=1e-4?e.toFixed(6):e.toExponential(2)}function P(e){return e==null||!Number.isFinite(e)?"—":`${e>0?"+":""}${e.toFixed(2)}%`}function T(e){return`${e.slice(0,6)}…${e.slice(-4)}`}const js={"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39":"0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39","0x95b303987a60c71504d99aa1b13b4da07b0790ab":"0x95B303987A60C71504D99Aa1b13B4DA07b0790ab","0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d":"0x2fa878Ab3F87CC1C9737Fc071108F904c0B0C95d","0x57fde0a71132198bbec939b98976993d8d89d225":"0x57fde0a71132198BBeC939B98976993d8D89D225","0xefd766ccb38eaf1dfd701853bfce31359239f305":"0xefD766CcB38EaF1dfd701853BFCe31359239F305","0x6b175474e89094c44da98b954eedeac495271d0f":"0x6B175474E89094C44Da98b954EedeAC495271d0F","0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2":"0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2","0x2260fac5e5542a773aa44fbcfedf7c193bc2c599":"0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599","0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48":"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48","0xdac17f958d2ee523a2206206994597c13d831ec7":"0xdAC17F958D2ee523a2206206994597C13D831ec7","0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07":"0x15D38573d2feeb82e7ad5187aB8c1D52810B1f07","0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f":"0x0Cb6f5a34Ad42ec934882A05265A7d5F59B51A2f","0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c":"0x02Ddd04e3F455D838cd1249292C58f3B79e3C3C","0xb17d901469b9208b17d916112988a3fed19b5ca1":"0xb17D901469B9208B17d916112988A3FeD19b5cA1","0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6":"0xCc78A0acDF847A2C1714D2A925bB4477df5d48a6"},_s={"0xa1077a294dde1b09bb078844df40758a5d0f9a27":"logos/pls.png","0x95b303987a60c71504d99aa1b13b4da07b0790ab":"logos/plsx.png","0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d":"logos/inc.png","0x2b591e99afe9f32eaa6214f7b7629768c40eeb39":"logos/hex.png","0x57fde0a71132198bbec939b98976993d8d89d225":"logos/ehex.png","0xf6f8db0aba00007681f8faf16a0fda1c9b030b11":"logos/prvx.png","0xefd766ccb38eaf1dfd701853bfce31359239f305":"logos/dai.png","0x15d38573d2feeb82e7ad5187ab8c1d52810b1f07":"logos/eusdc.png","0x0cb6f5a34ad42ec934882a05265a7d5f59b51a2f":"logos/eusdt.png","0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c":"logos/weth.png","0xb17d901469b9208b17d916112988a3fed19b5ca1":"logos/ewbtc.png","0xcc78a0acdf847a2c1714d2a925bb4477df5d48a6":"logos/atropa.png","0x6b175474e89094c44da98b954eedeac495271d0f":"logos/pdai.png","0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2":"logos/pweth.png","0x2260fac5e5542a773aa44fbcfedf7c193bc2c599":"logos/pwbtc.png","0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48":"logos/pusdc.png","0xdac17f958d2ee523a2206206994597c13d831ec7":"logos/pusdt.png","0xd6c31ba0754c4383a41c0e9df042c62b5e918f6d":"logos/bear.png","0xec4252e62c6de3d655ca9ce3afc12e553ebba274":"logos/pump.png","0x8da17db850315a34532108f0f5458fc0401525f6":"logos/solidx.png","0x1c81b4358246d3088ab4361ab755f3d8d4dd62d2":"logos/finvesta.png"};function Gs(e){const s=_s[e.toLowerCase()];return s?J(s):void 0}function Ws(e){return`https://dd.dexscreener.com/ds-data/tokens/pulsechain/${e.toLowerCase()}.png`}function we(e){const s=e.toLowerCase(),t=js[s]||(/[A-F]/.test(e.slice(2))?e:null);return t?`https://raw.githubusercontent.com/piteasio/app-tokens/main/token-logo/${t}.png`:null}function Ks(e,s,t){const a=e.toLowerCase(),r=[],o=Gs(a);o&&r.push(o),r.push(Ws(a));const c=t&&we(t)||we(e);return c&&r.push(c),s&&!s.includes("cdn.dexscreener.com/cms/")&&r.push(s),[...new Set(r.filter(Boolean))]}function A(e,s,t,a="",r){const o=Ks(e,t,r),c=o[0]||"",l=o.slice(1).join("|"),i=a.trim();return`<span class="tok-logo-wrap" data-fallbacks="${W(l)}">
    <img class="tok-logo${i?` ${W(i)}`:""}" src="${W(c)}" alt="" width="34" height="34" decoding="async"
      onerror="window.__bpLogoFail&&window.__bpLogoFail(this)" />
    <span class="tok-logo-fallback" hidden aria-hidden="true"></span>
  </span>`}function W(e){return e.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;")}function Ys(){const e=window;e.__bpLogoFail||(e.__bpLogoFail=s=>{const t=s.closest("[data-fallbacks]");if(!t){s.hidden=!0;return}const a=(t.dataset.fallbacks||"").split("|").filter(Boolean);if(a.length){const o=a.shift();t.dataset.fallbacks=a.join("|"),s.src=o;return}s.hidden=!0;const r=t.querySelector(".tok-logo-fallback");r&&(r.hidden=!1)})}const zs={home:"Coins",portfolio:"Portfolio",fork:"Fork bag",gas:"Gas",validators:"Validators",blocks:"Blocks",bridge:"Bridge",leagues:"Leagues",mint:"Mint",stables:"Stables",trends:"Trends",activity:"Activity",locked:"Locked",liquidity:"Liquidity",bubbles:"Bubbles",token:"Token"},Qs={coins:"home",home:"home",portfolio:"portfolio",bags:"portfolio",fork:"fork",forked:"fork",airdrop:"fork",gas:"gas",validators:"validators",blocks:"blocks",bridge:"bridge",leagues:"leagues",mint:"mint",stables:"stables",trends:"trends",activity:"activity",locked:"locked",liquidity:"liquidity",bubbles:"bubbles",token:"token"};function Re(e=location.hash){const s=e.replace(/^#\/?/,""),[t,...a]=s.split(/[/?&]/),r=(t||"coins").toLowerCase();if(r==="token"){const o=(a[0]||"").toLowerCase();return{route:"token",tokenAddr:/^0x[a-f0-9]{40}$/.test(o)?o:null}}return{route:Qs[r]??"home",tokenAddr:null}}function Le(e,s){return e==="home"?"#coins":e==="token"&&s?`#token/${s.toLowerCase()}`:`#${e}`}const Me=[{route:"blocks",label:"Blocks"},{route:"validators",label:"Validators"},{route:"bridge",label:"Bridge"},{route:"gas",label:"Gas"},{route:"activity",label:"Activity"},{route:"locked",label:"Locked"},{route:"leagues",label:"Leagues"},{route:"liquidity",label:"Liquidity"}],Ie=[{route:"home",label:"Coins"},{route:"stables",label:"Stables"},{route:"trends",label:"Trends"},{route:"bubbles",label:"Bubbles"},{route:"mint",label:"Mint"},{route:"fork",label:"Fork bag"}],Xe=[{href:"https://go.hex.com/",label:"HEX",external:!0},{href:"https://app.pulsex.com/",label:"PulseX",external:!0},{route:"portfolio",label:"Portfolio"}];function I(e,s){if(e.external&&e.href)return`<a href="${e.href}" rel="noopener noreferrer">${e.label}</a>`;const t=e.route||"home",a=t==="home"?"#coins":`#${t}`;return`<a class="${(s===t?" is-on":"").trim()}" href="${a}" data-route="${t}">${e.label}</a>`}function K(e,s,t,a){const r=s.some(o=>o.route&&o.route===t);return`<div class="nav-drop${r?" has-on":""}" data-drop="${a}">
    <button type="button" class="nav-drop-btn${r?" is-on":""}" data-drop-toggle="${a}">${e} ▾</button>
    <div class="nav-drop-panel" role="menu">${s.map(o=>I(o,t)).join("")}</div>
  </div>`}function Js(e){return`
    ${K("Stats",Me,e,"stats")}
    ${K("Coins",Ie,e,"coins")}
    ${K("Apps",Xe,e,"apps")}
    <a href="#portfolio" data-route="portfolio" class="${e==="portfolio"?"is-on":""}">Portfolio</a>
    <a href="https://bridge.pulsechain.com/" rel="noopener noreferrer">Buy</a>
    <a href="https://app.pulsex.com/" rel="noopener noreferrer">Swap</a>
    <button type="button" class="nav-item" id="menu-toggle" title="Full suite">Menu</button>
  `}function Zs(e){return[{route:"home",label:"Coins"},{route:"portfolio",label:"Portfolio"},{route:"fork",label:"Fork"},{route:"gas",label:"Gas"},{route:"validators",label:"Validators"},{route:"mint",label:"Mint"},{route:"bridge",label:"Bridge"},{route:"leagues",label:"Leagues"},{href:"https://app.pulsex.com/",label:"Swap",external:!0}].map(t=>{if(t.external&&t.href)return`<a class="btn" href="${t.href}" rel="noopener noreferrer">${t.label}</a>`;const a=t.route||"home",r=a==="home"?"#coins":`#${a}`;return`<a class="btn${e===a?" is-on":""}" href="${r}" data-route="${a}">${t.label}</a>`}).join("")}function et(e){return`<div class="suite-menu card" id="suite-menu" hidden>
    <div class="suite-cols">
      <div>
        <h3>Stats</h3>
        ${Me.map(s=>I(s,e)).join("")}
      </div>
      <div>
        <h3>Coins</h3>
        ${Ie.map(s=>I(s,e)).join("")}
      </div>
      <div>
        <h3>Apps</h3>
        ${Xe.map(s=>I(s,e)).join("")}
        <a href="https://bridge.pulsechain.com/" rel="noopener noreferrer">Buy PLS</a>
        <a href="https://app.pulsex.com/" rel="noopener noreferrer">Swap</a>
        <button type="button" class="suite-rpc" id="rpc-toggle" title="Custom RPC">Custom RPC</button>
      </div>
    </div>
  </div>`}function C(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function Ve(e){return`
    <div class="rpc-panel card" id="rpc-panel">
      <div class="rpc-head">
        <strong>Custom RPC</strong>
        <span class="muted">Saved in this browser only · PulseChain ${ee}</span>
      </div>
      <form class="rpc-form" id="rpc-form">
        <input id="rpc-url" type="url" spellcheck="false" placeholder="${E}" value="${C(e.rpcDraft)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${e.rpcBusy?"disabled":""}>Save</button>
        <button class="btn" type="button" id="rpc-test" ${e.rpcBusy?"disabled":""}>Test</button>
        <button class="btn" type="button" id="rpc-reset" ${e.rpcBusy?"disabled":""}>Default</button>
      </form>
      <p class="muted tight">Active: ${C(w())}</p>
      ${e.rpcMsg?`<p class="status${/^(OK|Saved|Reset)/.test(e.rpcMsg)?"":" error"}">${C(e.rpcMsg)}</p>`:""}
    </div>
  `}function je(e){const s=document.querySelector("#rpc-url");s?.addEventListener("input",()=>{e.setDraft(s.value)}),document.querySelector("#rpc-form")?.addEventListener("submit",t=>{t.preventDefault();const a=document.querySelector("#rpc-url");try{Fe(a?.value||""),e.setDraft(w()),e.setMsg(`Saved · ${w()}`)}catch(r){e.setMsg(r instanceof Error?r.message:"Save failed")}e.repaint()}),document.querySelector("#rpc-test")?.addEventListener("click",()=>{(async()=>{const a=(document.querySelector("#rpc-url")?.value||e.getDraft()||E).trim()||E;e.setBusy(!0),e.setMsg("Probing…"),e.repaint();const r=await hs(a);e.setBusy(!1),r.ok?r.chainId!==ee?e.setMsg(`OK but chainId ${r.chainId} (expected ${ee})`):e.setMsg(`OK · chainId ${r.chainId}`):e.setMsg(r.error||"Probe failed"),e.repaint()})()}),document.querySelector("#rpc-reset")?.addEventListener("click",()=>{ms(),e.setDraft(E),e.setMsg(`Reset to ${E}`),e.repaint()})}const st={"0xa1077a294dde1b09bb078844df40758a5d0f9a27":.8759,"0x95b303987a60c71504d99aa1b13b4da07b0790ab":.8633,"0x2fa878ab3f87cc1c9737fc071108f904c0b0c95d":0,"0x2b591e99afe9f32eaa6214f7b7629768c40eeb39":.0312,"0x57fde0a71132198bbec939b98976993d8d89d225":.0854};function tt(e){return st[e.toLowerCase()]??0}function _e(e,s,t){if(s==null||!Number.isFinite(s))return null;if(t)return s;const a=tt(e);return!(a>0)||a>=1?s:s*(1-a)}function Ce(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function Ge(e){return e==null||!Number.isFinite(e)||e===0?"":e>0?"up":"down"}function We(e,s){return e?s==="m5"?e.change.m5??null:s==="h1"?e.change.h1??e.change.h6??null:e.change.h24??null:null}function xe(e){return e==null||!Number.isFinite(e)?"—":e>=1e3?`${(e/1e3).toFixed(e>=1e4?0:2)}K`.replace(/\.00K/,"K"):String(Math.round(e))}function Ke(e,s){return e==null||!(e>0)?"—":`${(e/s).toFixed(3).replace(/\.?0+$/,"")}x Sac`}function X(e,s){return e.byAddr.get(s.toLowerCase())}function Ye(e,s,t){return A(s,t,e?.logoUrl,"tok-logo-lg",e?.logoKey)}function ze(e,s){if(!e?.priceUsd||!(e.priceUsd>0))return null;const t=s??e.fdv;return t==null||!(t>0)?null:t/e.priceUsd}function at(e,s){const t=X(e,h)?.priceUsd??null,a=s?.priceUsd??null;if(t==null||a==null||!(t>0)||!(a>0))return{pls:null,ratio:""};const r=a/t,o=r>=1?`1:${r.toFixed(r>=100?0:2)}`:`${r.toPrecision(3)} PLS`;return{pls:r,ratio:o}}function Qe(e){return`<a class="gp-chart-btn" href="${b.dexChart(e)}" rel="noopener noreferrer" title="Open chart" data-chart="1" aria-label="Open chart">↗</a>`}function nt(e,s){return s.map(t=>`<button type="button" class="tf${e===t.id?" is-on":""}" data-window="${t.id}">${t.label}</button>`).join("")}function rt(e){const s=X(e,h),t=We(s,e.window),a=s?.marketCap??s?.fdv??null,r=_e(h,a,e.includeOa),o=ze(s,a);return`<div class="gp-pls">
    <a class="gp-pls-hit" href="#token/${h}" data-route="token" data-token="${h}">
      <div class="gp-token">
        ${Ye(s,h,"PLS")}
        <div>
          <div class="sym">PLS</div>
          <div class="name">Pulse</div>
        </div>
      </div>
      <div class="usdOuter">
        <div class="px">${f(s?.priceUsd??null,6)}</div>
        <div class="sac">${Ke(s?.priceUsd??null,e.sacUsd)}</div>
      </div>
      <div class="${Ge(t)} big">${P(t)}</div>
      <div class="gp-stat">
        <span>Market Cap${e.includeOa?"":" · ex OA"}</span>
        <strong>${f(r)}</strong>
      </div>
      <div class="gp-stat">
        <span>Supply</span>
        <strong>${g(o)}</strong>
      </div>
    </a>
    ${Qe(h)}
  </div>`}function R(e,s,t,a,r){const o=X(e,s),c=We(o,e.window),l=o?.marketCap??o?.fdv??null,i=_e(s,l,e.includeOa),d=ze(o,l),{pls:u,ratio:m}=at(e,o),L=(r?.hex?X(e,fe):void 0)?.priceUsd??null,H=L!=null&&o?.priceUsd!=null&&o.priceUsd>0?`1:${(L/o.priceUsd).toFixed(2)}`:"";let O="";r?.hex?O=`<div class="gp-price-meta">${u!=null?`${g(u)} PLS`:"—"} · <span class="ehex">incl. eHEX: ${f(L)}</span></div>`:t==="PLSX"?O=`<div class="gp-price-meta">${u!=null?`${g(u)} PLS${m?` (${m})`:""}`:"—"} · ${Ke(o?.priceUsd??null,e.sacUsd)}</div>`:O=`<div class="gp-price-meta">${u!=null?`${g(u)} PLS`:"—"}</div>`;const rs=r?.hex?`<div class="gp-liq">eHEX: ${f(L)}${H?` (${H})`:""} · Liquidity: ${f(o?.liquidityUsd??null)}</div>`:`<div class="gp-liq">Liquidity: ${f(o?.liquidityUsd??null)}</div>`;return`<div class="gp-major">
    <div class="gp-major-top">
      <a class="gp-token" href="#token/${s}" data-route="token" data-token="${s}">
        ${Ye(o,s,t)}
        <div>
          <div class="sym">${Ce(t)}</div>
          ${a&&a.toUpperCase()!==t.toUpperCase()?`<div class="name">${Ce(a)}</div>`:""}
        </div>
      </a>
      ${Qe(s)}
    </div>
    <a class="gp-major-body" href="#token/${s}" data-route="token" data-token="${s}">
      <div class="gp-price-row">
        <div>
          <div class="px">${f(o?.priceUsd??null)}</div>
          ${O}
        </div>
        <div class="${Ge(c)} big">${P(c)}</div>
      </div>
      <div class="gp-flow">
        <div><span>Sells</span><strong>${xe(o?.sells24h)}</strong></div>
        <div class="vol"><span>Volume</span><strong>${f(o?.volumeUsd??null)}</strong></div>
        <div><span>Buys</span><strong>${xe(o?.buys24h)}</strong></div>
      </div>
      <div class="gp-stats">
        <div><span>Market Cap${e.includeOa?"":" · ex OA"}</span><strong>${f(i)}</strong></div>
        <div><span>Supply</span><strong>${g(d)}</strong></div>
      </div>
      ${rs}
    </a>
  </div>`}function ot(e){return`<div class="gp-majors">
    ${R(e,le,"PLSX","PulseX")}
    ${R(e,de,"INC","Incentive")}
    ${R(e,v,"HEX","HEX",{hex:!0})}
    ${R(e,ue,"PRVX","ProveX")}
  </div>`}function ct(e,s,t){return`<div class="gp-home">
    <div class="tf-row">
      <div class="tf-pills" aria-label="Timeframe">${nt(e.window,s)}</div>
    </div>
    ${rt(e)}
    ${ot(e)}
    <div class="gp-actions">${t}</div>
  </div>`}const it=1e-4,lt=[{id:"m5",label:"5m"},{id:"h1",label:"1h"},{id:"h24",label:"24h"},{id:"d7",label:"7d"},{id:"d30",label:"30d"}];function Je(e){const s=e.change.h24,t=s==null||!Number.isFinite(s)||s===0?"":s>0?"up":"down";return`<a class="chip" href="#token/${e.address}" data-route="token" data-token="${e.address}" title="${C(e.name)} · ${e.address}">
    <div class="chip-top">
      <div class="chip-id">
        ${A(e.address,e.symbol,e.logoUrl,"",e.logoKey)}
        <div>
          <div class="sym">${C(e.symbol)}</div>
          ${e.name.toUpperCase()===e.symbol.toUpperCase()?"":`<div class="name">${C(e.name)}</div>`}
        </div>
      </div>
      <div class="${t}">${P(s)}</div>
    </div>
    <div class="px">${f(e.priceUsd)}</div>
    <div class="row">
      <span>Vol ${f(e.volumeUsd)}</span>
      <span>Liq ${f(e.liquidityUsd)}</span>
    </div>
  </a>`}function dt(e){const s={popular:[],bridged:[],stables:[],memecoins:[],forked:[]};for(const a of e)a.address!==h&&s[a.section].push(a);return["popular","bridged","stables","memecoins","forked"].map(a=>({id:a,rows:s[a]})).filter(a=>a.rows.length>0)}function ut(e){const t=dt(e.tokens).map(o=>`<section class="section" id="sec-${o.id}">
        <div class="section-head">
          <h2>${Y[o.id]}</h2>
          <span class="muted">${o.rows.length}</span>
        </div>
        <div class="board">${o.rows.map(Je).join("")}</div>
      </section>`).join(""),a=`
    <button type="button" class="btn${e.includeOa?" is-on":""}" id="include-oa" title="Toggle Origin Address in market caps">Include OA</button>
    <button type="button" class="btn" id="show-coins">Show in Coins</button>
    <a class="btn" href="#fork" data-route="fork">Fork bag</a>
    <a class="btn" href="#portfolio" data-route="portfolio">Check bags</a>
  `,r=ct({byAddr:e.byAddr,window:e.window,includeOa:e.includeOa,sacUsd:it},lt,a);e.host.innerHTML=`
    ${r}
    <div class="toolbar" id="coins">
      <h2>Coins</h2>
      <p class="muted tight">Scroll the categories — same job as old GoPulse after the majors strip.</p>
    </div>
    ${t||`<div class="card">${e.tokens.length?"No coins match that search.":"Waiting for coin board…"}</div>`}
  `}function ft(e){const s=r=>e.byAddr.get(r.toLowerCase()),t=e.bag;let a="";if(t){const r=(s(h)?.priceUsd||0)*t.pls,o=t.tokens.map(c=>{const l=s(c.address)?.priceUsd??null,i=l!=null?l*c.balance:null;return`<tr>
          <td><a href="${b.dexChart(c.address)}" rel="noopener noreferrer">${C(c.symbol)}</a>
            <div class="name">${C(c.name)}</div></td>
          <td class="num">${g(c.balance)}</td>
          <td class="num">${f(l)}</td>
          <td class="num">${f(i)}</td>
        </tr>`}).join("");a=`
      <div class="bag-summary card">
        <div><span class="muted">Wallet</span><strong><a href="${b.scanAddress(t.address)}" rel="noopener noreferrer">${T(t.address)}</a></strong></div>
        <div><span class="muted">PLS (${t.plsSource})</span><strong>${g(t.pls)}</strong> <span class="muted">${f(r)}</span></div>
        <div><span class="muted">Tokens</span><strong>${t.tokens.length}</strong></div>
      </div>
      ${t.rpcError?`<p class="status error">RPC PLS failed (${C(t.rpcError)}) — used Blockscout fallback.</p>`:""}
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Token</th><th class="num">Balance</th><th class="num">Price</th><th class="num">Value</th></tr></thead>
          <tbody>
            <tr>
              <td>PLS<div class="name">Native</div></td>
              <td class="num">${g(t.pls)}</td>
              <td class="num">${f(s(h)?.priceUsd??null)}</td>
              <td class="num">${f(r)}</td>
            </tr>
            ${o||'<tr><td colspan="4" class="muted">No PRC-20 balances returned.</td></tr>'}
          </tbody>
        </table>
      </div>`}e.host.innerHTML=`
    <section class="portfolio">
      <h2>Check your bags</h2>
      <p class="muted">Paste a PulseChain address. PLS reads your RPC; token list from Blockscout. Prices from the coin board when known.
        Want the state-fork airdrop face? <a href="#fork" data-route="fork">Fork bag</a>.</p>
      ${Ve(e.rpc)}
      <form class="bag-form" id="bag-form">
        <input id="bag-addr" type="text" spellcheck="false" placeholder="0x…" value="${C(e.bagAddr)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${e.bagLoading?"disabled":""}>${e.bagLoading?"Reading…":"Check bags"}</button>
      </form>
      ${e.bagError?`<p class="status error">${C(e.bagError)}</p>`:""}
      ${a}
    </section>
  `,je({getDraft:()=>e.rpc.rpcDraft,setDraft:r=>e.onRpcChange({rpcDraft:r}),setMsg:r=>e.onRpcChange({rpcMsg:r}),setBusy:r=>e.onRpcChange({rpcBusy:r}),getBusy:()=>e.rpc.rpcBusy,repaint:e.repaint}),document.querySelector("#bag-form")?.addEventListener("submit",r=>{r.preventDefault();const o=document.querySelector("#bag-addr");e.onCheck(o?.value||"")})}function p(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function y(e,s){return`<header class="suite-head">
    <h2>${p(e)}</h2>
    <p class="muted">${p(s)}</p>
  </header>`}function D(e){return`<div class="suite-links">${e.map(s=>`<a class="suite-link card" href="${s.href}" rel="noopener noreferrer">
        <strong>${p(s.label)}</strong>
        ${s.note?`<span class="muted">${p(s.note)}</span>`:""}
        <span class="ext">↗</span>
      </a>`).join("")}</div>`}function Se(e){return Number.isFinite(e)?e>=1e3?`${(e/1e3).toFixed(2)}k gwei`:e>=1?`${e.toFixed(2)} gwei`:`${e.toPrecision(3)} gwei`:"—"}function pt(e,s,t,a,r){const o=e?.pulse,c=e?.eth,l=o&&a!=null&&Number.isFinite(a)?o.transferNative*a:null,i=c&&r!=null&&Number.isFinite(r)?c.transferNative*r:null,d=l!=null&&i!=null&&l>0&&Number.isFinite(l)&&Number.isFinite(i)?i/l:null,u=d!=null?`${d.toFixed(0)}× cheaper in USD (simple transfer)`:e?.cheaperFactor!=null&&Number.isFinite(e.cheaperFactor)?`gwei ratio ${e.cheaperFactor.toFixed(2)}× (use USD row — Pulse gwei scale differs)`:"—";return`
    <section class="suite">
      ${y("Gas compare","Live PulseChain vs Ethereum gas — same job as old GoPulse /gas.")}
      ${t?`<p class="status error">${p(t)}</p>`:""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">PulseChain</span>
          <strong>${s?"…":Se(o?.gasPriceGwei??NaN)}</strong>
          <span class="muted">21k ≈ ${s?"…":g(o?.transferNative??null)} PLS · ${f(l)}</span>
          ${o?.error?`<span class="status error">${p(o.error)}</span>`:""}
        </article>
        <article class="card suite-stat">
          <span class="muted">Ethereum</span>
          <strong>${s?"…":Se(c?.gasPriceGwei??NaN)}</strong>
          <span class="muted">21k ≈ ${s?"…":g(c?.transferNative??null)} ETH · ${f(i)}</span>
          ${c?.error?`<span class="status error">${p(c.error)}</span>`:""}
        </article>
        <article class="card suite-stat">
          <span class="muted">Compare</span>
          <strong>${s?"…":u}</strong>
          <span class="muted">Tip block ${e?.tipBlock!=null?e.tipBlock.toLocaleString():"—"}</span>
        </article>
      </div>
      <p class="muted tight">Pulse uses your custom RPC. ETH reads publicnode. USD uses WPLS + WETH board prices when known.</p>
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh gas</button>
    </section>`}function bt(e,s,t){const a=e?.timestamp!=null?`${Math.max(0,Math.floor(Date.now()/1e3-e.timestamp))}s ago`:"—";return`
    <section class="suite">
      ${y("Validators","Network tip + where people run validators worldwide. No fake globe — live RPC + official launch pads.")}
      ${t?`<p class="status error">${p(t)}</p>`:""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">Latest block</span>
          <strong>${s?"…":e?.blockNumber?e.blockNumber.toLocaleString():"—"}</strong>
          <span class="muted">${a}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Peers (RPC)</span>
          <strong>${s?"…":e?.peerCount!=null?e.peerCount.toLocaleString():"—"}</strong>
          <span class="muted">${e?.clientVersion?p(e.clientVersion):"client unknown"}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Block gas</span>
          <strong>${s?"…":e?.gasUsed!=null?e.gasUsed.toLocaleString():"—"}</strong>
          <span class="muted">limit ${e?.gasLimit!=null?e.gasLimit.toLocaleString():"—"}</span>
        </article>
      </div>
      ${D([{href:b.launchpad,label:"Official staking launchpad",note:"launchpad.pulsechain.com — deposit & validator onboarding"},{href:b.validatorsStore,label:"ValidatorStore",note:"Hosted validators worldwide"},{href:b.graffiti,label:"Graffiti leaderboard",note:"What validators are painting on blocks"},{href:b.docsValidators,label:"Run a node (official compose)",note:"pulsechain-mainnet GitLab"}])}
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh tip</button>
    </section>`}function mt(e,s,t){const a=e?.blockNumber!=null&&e.blockNumber>0?b.scanBlock(e.blockNumber):b.scan;return`
    <section class="suite">
      ${y("Blocks","Live tip from your RPC — open Scan for history.")}
      ${t?`<p class="status error">${p(t)}</p>`:""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">Block</span>
          <strong>${s?"…":e?.blockNumber?.toLocaleString()||"—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">Tx in tip</span>
          <strong>${s?"…":e?.txCount!=null?String(e.txCount):"—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">RPC</span>
          <strong class="small-strong">${p(e?.rpcUrl||"—")}</strong>
        </article>
      </div>
      <p><a class="btn btn-accent" href="${a}" rel="noopener noreferrer">Open on Scan ↗</a>
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh</button></p>
    </section>`}function ht(e){const{addr:s,bag:t,loading:a,error:r,byAddr:o}=e,c=z.map(u=>{const m=t?.tokens.find(H=>H.address===u.address.toLowerCase()),x=o.get(u.address.toLowerCase())?.priceUsd??null,L=m&&x!=null?m.balance*x:null;return{...u,bal:m?.balance??null,usd:L}}),l=t?.tokens.filter(u=>us(u.address)&&!z.some(m=>m.address.toLowerCase()===u.address))||[],i=c.map(u=>{const m=o.get(u.address.toLowerCase());return`<tr>
        <td><div class="chip-id">${A(u.address,u.symbol,m?.logoUrl,"",m?.logoKey)}<div>
          <a href="#token/${u.address}" data-route="token" data-token="${u.address}">${p(u.symbol)}</a>
          ${u.name.toUpperCase()===u.symbol.toUpperCase()?"":`<div class="name">${p(u.name)}</div>`}</div></div></td>
        <td class="num">${u.bal==null?t?"0":"—":g(u.bal)}</td>
        <td class="num">${f(u.usd)}</td>
        <td><a class="btn" href="${b.scanToken(u.address)}" rel="noopener noreferrer">Scan</a></td>
      </tr>`}).join(""),d=l.map(u=>{const m=o.get(u.address)?.priceUsd??null,x=m!=null?m*u.balance:null;return`<tr>
        <td>${p(u.symbol)}<div class="name">${p(u.name)}</div></td>
        <td class="num">${g(u.balance)}</td>
        <td class="num">${f(x)}</td>
        <td><a class="btn" href="${b.scanToken(u.address)}" rel="noopener noreferrer">Scan</a></td>
      </tr>`}).join("");return`
    <section class="suite">
      ${y("Fork bag / airdrops","PulseChain copied Ethereum state at launch. Paste an address to see classic forked bags (pDAI, pWETH, pWBTC, pUSDC, pUSDT).")}
      <form class="bag-form" id="fork-form">
        <input id="fork-addr" type="text" spellcheck="false" placeholder="0x…" value="${p(s)}" autocomplete="off" />
        <button class="btn btn-accent" type="submit" ${a?"disabled":""}>${a?"Reading…":"Check fork bag"}</button>
      </form>
      ${r?`<p class="status error">${p(r)}</p>`:""}
      ${t?`<p class="muted">Wallet <a href="${b.scanAddress(t.address)}" rel="noopener noreferrer">${T(t.address)}</a>
             · native PLS ${g(t.pls)}</p>`:""}
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Fork token</th><th class="num">Balance</th><th class="num">Value</th><th></th></tr></thead>
          <tbody>${i}${d}</tbody>
        </table>
      </div>
      <p class="muted tight">These are state-fork copies — not bridge deposits. Bridged assets live under Bridge / Bridged on Coins.</p>
    </section>`}function gt(){return`
    <section class="suite">
      ${y("Mint / launch a coin","Old GoPulse had a mint face. BroPulse opens battle-tested launchers — we do not run a fake mint contract.")}
      ${D([{href:b.mintPortal,label:"PulseX tokens portal",note:"Create / manage pairs the PulseX way"},{href:b.mintPulseX,label:"Add liquidity on PulseX",note:"Often the next step after a new PRC-20"},{href:b.scan,label:"Verify on Scan",note:"Publish source after deploy"}])}
      <p class="muted tight">Deploying a token still needs your wallet + a factory you trust. Not financial advice.</p>
    </section>`}function yt(e){const s=e.filter(a=>a.section==="bridged").slice(0,24),t=s.map(a=>`<a class="chip" href="#token/${a.address}" data-route="token" data-token="${a.address}">
        <div class="chip-top"><div class="chip-id">${A(a.address,a.symbol,a.logoUrl,"",a.logoKey)}<div><div class="sym">${p(a.symbol)}</div></div></div>
        <div class="${(a.change.h24||0)>0?"up":(a.change.h24||0)<0?"down":""}">${P(a.change.h24)}</div></div>
        <div class="px">${f(a.priceUsd)}</div>
      </a>`).join("");return`
    <section class="suite">
      ${y("Bridge","Move value onto Pulse — official bridge — plus live bridged coin quotes from the board.")}
      ${D([{href:b.buy,label:"Official PulseChain bridge",note:"bridge.pulsechain.com"},{href:b.liberty,label:"Liberty / current gopulse.com",note:"Post-sale on-ramp face (not the old suite)"}])}
      <div class="section-head"><h3>Bridged on the board</h3><span class="muted">${s.length}</span></div>
      <div class="board">${t||'<div class="card muted">No bridged quotes yet — hit Refresh.</div>'}</div>
    </section>`}function vt(e){const{snap:s,loading:t,cores:a,active:r,logoOf:o}=e,c=a.map(d=>`<button type="button" class="btn league-tab${d.address.toLowerCase()===r.toLowerCase()?" is-on":""}" data-league="${d.address}">
        ${A(d.address,d.symbol,o?.(d.address)??null,"tok-logo-sm",d.address)}
        <span>${p(d.symbol)}</span>
      </button>`).join(""),l=(s?.buckets||[]).map(d=>`<article class="card suite-stat">
        <span class="muted">${p(d.name)} · ≥ ${f(d.minUsd)}</span>
        <strong>${t?"…":d.count}</strong>
      </article>`).join(""),i=(s?.holders||[]).slice(0,25).map((d,u)=>`<tr>
        <td class="num">${u+1}</td>
        <td><a href="${b.scanAddress(d.address)}" rel="noopener noreferrer">${T(d.address)}</a></td>
        <td class="num">${g(d.balance)}</td>
        <td class="num">${f(d.usd)}</td>
      </tr>`).join("");return`
    <section class="suite">
      ${y("Leagues","Sea-creature buckets from Scan top holders + board price (sample of top 50 — not the full holder set).")}
      <div class="gp-actions">${c}</div>
      ${s?.error?`<p class="status error">${p(s.error)}</p>`:""}
      <div class="suite-grid">${l}</div>
      <div class="table-wrap card">
        <table>
          <thead><tr><th>#</th><th>Holder</th><th class="num">Balance</th><th class="num">USD</th></tr></thead>
          <tbody>${t?'<tr><td colspan="4" class="muted">Loading holders…</td></tr>':i||'<tr><td colspan="4" class="muted">No holders returned.</td></tr>'}</tbody>
        </table>
      </div>
      <p class="muted tight">${s?`${p(s.symbol)} · top ${s.holders.length} · ${f(s.priceUsd)}`:""}</p>
      <button type="button" class="btn" id="suite-refresh" ${t?"disabled":""}>Refresh leagues</button>
    </section>`}function kt(e,s){if(!s)return`<section class="suite">${y("Token","Paste or open a token from the board.")}</section>`;if(!e)return`
      <section class="suite">
        ${y("Token",s)}
        <p class="muted">Not on the live board yet — open Scan / DexScreener.</p>
        ${D([{href:b.scanToken(s),label:"Scan token",note:s},{href:b.dexChart(s),label:"DexScreener chart",note:"PulseChain pair"}])}
        <p><a class="btn" href="#coins" data-route="home">Back to Coins</a></p>
      </section>`;const t=e.change.h24;return`
    <section class="suite">
      <header class="suite-head token-head">
        ${A(e.address,e.symbol,e.logoUrl,"tok-logo-xl",e.logoKey)}
        <div>
          <h2>${p(e.symbol)}</h2>
          ${e.name.toUpperCase()===e.symbol.toUpperCase()?"":`<p class="muted">${p(e.name)}</p>`}
        </div>
      </header>
      <div class="suite-grid">
        <article class="card suite-stat"><span class="muted">Price</span><strong>${f(e.priceUsd,6)}</strong><span class="${(t||0)>0?"up":(t||0)<0?"down":""}">${P(t)}</span></article>
        <article class="card suite-stat"><span class="muted">Liquidity</span><strong>${f(e.liquidityUsd)}</strong></article>
        <article class="card suite-stat"><span class="muted">Volume 24h</span><strong>${f(e.volumeUsd)}</strong></article>
        <article class="card suite-stat"><span class="muted">Market cap</span><strong>${f(e.marketCap??e.fdv)}</strong></article>
        <article class="card suite-stat"><span class="muted">Buys / sells</span><strong>${e.buys24h??"—"} / ${e.sells24h??"—"}</strong></article>
        <article class="card suite-stat"><span class="muted">Section</span><strong>${p(e.section)}</strong></article>
      </div>
      ${D([{href:b.dexChart(e.address),label:"Chart on DexScreener",note:"Candles + trades"},{href:b.scanToken(e.address),label:"Token on Scan",note:"Holders · contract"},{href:b.swap,label:"Trade on PulseX",note:"Swap"}])}
      <p class="muted tight">${p(e.address)}</p>
      <p><a class="btn" href="#coins" data-route="home">Back to Coins</a>
      <a class="btn" href="#leagues" data-route="leagues">Leagues</a></p>
    </section>`}function $t(e,s,t){const r=t.filter(o=>o.section===s).map(o=>`<a class="chip" href="#token/${o.address}" data-route="token" data-token="${o.address}">
        <div class="chip-top"><div class="chip-id">${A(o.address,o.symbol,o.logoUrl,"",o.logoKey)}<div><div class="sym">${p(o.symbol)}</div>${o.name.toUpperCase()===o.symbol.toUpperCase()?"":`<div class="name">${p(o.name)}</div>`}</div></div>
        <div class="${(o.change.h24||0)>0?"up":(o.change.h24||0)<0?"down":""}">${P(o.change.h24)}</div></div>
        <div class="px">${f(o.priceUsd)}</div>
        <div class="row"><span>Vol ${f(o.volumeUsd)}</span><span>Liq ${f(o.liquidityUsd)}</span></div>
      </a>`).join("");return`
    <section class="suite">
      ${y(zs[e],Y[s])}
      <div class="board">${r||`<div class="card muted">Nothing in ${Y[s]} yet.</div>`}</div>
    </section>`}function wt(e){const t=[...e].filter(a=>a.change.h24!=null&&Number.isFinite(a.change.h24)).sort((a,r)=>Math.abs(r.change.h24||0)-Math.abs(a.change.h24||0)).slice(0,30).map(a=>`<a class="chip" href="#token/${a.address}" data-route="token" data-token="${a.address}">
        <div class="chip-top"><div class="chip-id">${A(a.address,a.symbol,a.logoUrl,"",a.logoKey)}<div><div class="sym">${p(a.symbol)}</div></div></div>
        <div class="${(a.change.h24||0)>=0?"up":"down"}">${P(a.change.h24)}</div></div>
        <div class="px">${f(a.priceUsd)}</div>
        <div class="row"><span>Vol ${f(a.volumeUsd)}</span></div>
      </a>`).join("");return`
    <section class="suite">
      ${y("Trends","Biggest |24h| movers on the live board.")}
      <div class="board">${t||'<div class="card muted">Waiting on quotes…</div>'}</div>
    </section>`}function Lt(e,s){const t=(e?.blocks||[]).map(a=>{const r=a.timestamp>0?`${Math.max(0,Math.floor(Date.now()/1e3-a.timestamp))}s`:"—";return`<tr>
        <td><a href="${b.scanBlock(a.number)}" rel="noopener noreferrer">${a.number.toLocaleString()}</a></td>
        <td class="num">${a.txCount}</td>
        <td class="num">${a.gasUsed.toLocaleString()}</td>
        <td class="num">${r}</td>
        <td class="muted">${a.miner?T(a.miner):"—"}</td>
      </tr>`}).join("");return`
    <section class="suite">
      ${y("Activity","Latest blocks from your RPC — tx count, gas used, proposer. Same job as old GoPulse /activity (table, not fancy charts yet).")}
      ${e?.error?`<p class="status error">${p(e.error)}</p>`:""}
      <div class="table-wrap card">
        <table>
          <thead><tr><th>Block</th><th class="num">Txs</th><th class="num">Gas used</th><th class="num">Age</th><th>Miner</th></tr></thead>
          <tbody>${s?'<tr><td colspan="5" class="muted">Loading…</td></tr>':t||'<tr><td colspan="5" class="muted">No blocks.</td></tr>'}</tbody>
        </table>
      </div>
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh activity</button>
      <a class="btn" href="${b.scan}" rel="noopener noreferrer">Open Scan ↗</a>
    </section>`}function Ct(e,s,t){const a=e?.lockedHearts!=null&&t!=null?e.lockedHearts*t:null;return`
    <section class="suite">
      ${y("Locked","pHEX hearts locked in stakes — live from your RPC (HEX.globals). Other protocols stay on Scan / HEX app.")}
      ${e?.error?`<p class="status error">${p(e.error)}</p>`:""}
      <div class="suite-grid">
        <article class="card suite-stat">
          <span class="muted">HEX day</span>
          <strong>${s?"…":e?.currentDay!=null?e.currentDay.toLocaleString():"—"}</strong>
        </article>
        <article class="card suite-stat">
          <span class="muted">Locked HEX</span>
          <strong>${s?"…":g(e?.lockedHearts??null)}</strong>
          <span class="muted">${f(a)}</span>
        </article>
        <article class="card suite-stat">
          <span class="muted">Contract</span>
          <strong class="small-strong"><a href="${b.scanToken(v)}" rel="noopener noreferrer">${T(v)}</a></strong>
        </article>
      </div>
      ${D([{href:b.hex,label:"HEX stakes app",note:"go.hex.com"},{href:b.scanToken(v),label:"pHEX on Scan",note:"Contract + holders"}])}
      <button type="button" class="btn" id="suite-refresh" ${s?"disabled":""}>Refresh locked</button>
    </section>`}function xt(e){const s=e.filter(r=>(r.liquidityUsd||0)>0||(r.marketCap||0)>0).slice(0,40),t=Math.max(1,...s.map(r=>r.liquidityUsd||r.marketCap||1)),a=s.map((r,o)=>{const c=r.liquidityUsd||r.marketCap||1,l=28+Math.sqrt(c/t)*72,i=o%8*12+4,d=Math.floor(o/8)*18+8,u=r.change.h24;return`<a class="bubble ${u==null||!Number.isFinite(u)||u===0?"flat":u>0?"up":"down"}" href="#token/${r.address}" data-route="token" data-token="${r.address}"
        style="width:${l}px;height:${l}px;left:${i}%;top:${d}%"
        title="${p(r.symbol)} · liq ${f(r.liquidityUsd)} · ${P(u)}">
        ${A(r.address,r.symbol,r.logoUrl,"tok-logo-bubble",r.logoKey)}
        <span class="bubble-pct">${P(u)}</span>
      </a>`}).join("");return`
    <section class="suite">
      ${y("Bubbles","Liquidity-sized bubbles from the live board — GoPulse had a sibling bubble face; this is our kit version.")}
      <div class="bubble-stage card">${a||'<p class="muted">Waiting on board quotes…</p>'}</div>
      <p class="muted tight">${s.length} coins · size ∝ liquidity · green/red = 24h</p>
    </section>`}function St(e,s){const t=a=>s.byAddr.get(a.toLowerCase());switch(s.route){case"gas":{const a=t(h)?.priceUsd??null,r=t("0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2")?.priceUsd??t("0x02dcdd04e3f455d838cd1249292c58f3b79e3c3c")?.priceUsd??null;e.innerHTML=pt(s.gas,s.gasLoading,s.gasError,a,r);break}case"validators":e.innerHTML=bt(s.tip,s.tipLoading,s.tipError);break;case"blocks":e.innerHTML=mt(s.tip,s.tipLoading,s.tipError);break;case"fork":e.innerHTML=ht({addr:s.forkAddr,bag:s.forkBag,loading:s.forkLoading,error:s.forkError,byAddr:s.byAddr}),document.querySelector("#fork-form")?.addEventListener("submit",a=>{a.preventDefault();const r=document.querySelector("#fork-addr");s.onForkSubmit(r?.value||"")});break;case"mint":e.innerHTML=gt();break;case"bridge":e.innerHTML=yt(s.tokens);break;case"leagues":e.innerHTML=vt({snap:s.leagues,loading:s.leaguesLoading,cores:te(),active:s.leagueAddr,logoOf:a=>t(a)?.logoUrl??null});break;case"token":e.innerHTML=kt(s.tokenAddr&&t(s.tokenAddr)||null,s.tokenAddr);break;case"stables":e.innerHTML=$t("stables","stables",s.tokens);break;case"trends":e.innerHTML=wt(s.tokens);break;case"activity":e.innerHTML=Lt(s.activity,s.activityLoading);break;case"locked":e.innerHTML=Ct(s.hexLocked,s.hexLockedLoading,t(v)?.priceUsd??null);break;case"liquidity":{const a=[...s.tokens].filter(r=>(r.liquidityUsd||0)>0).sort((r,o)=>(o.liquidityUsd||0)-(r.liquidityUsd||0)).slice(0,36);e.innerHTML=`
        <section class="suite">
          <header class="suite-head"><h2>Liquidity</h2>
          <p class="muted">Highest liquidity on the live board — open a chip for the token face.</p></header>
          <div class="board">${a.map(Je).join("")||'<div class="card muted">No quotes yet.</div>'}</div>
        </section>`;break}case"bubbles":e.innerHTML=xt(s.tokens);break;default:s.paintHome()}document.querySelector("#suite-refresh")?.addEventListener("click",()=>{s.onSuiteRefresh()}),document.querySelectorAll("[data-league]").forEach(a=>{a.addEventListener("click",()=>{const r=a.dataset.league;r&&s.onLeaguePick(r)})})}const Ae=Re(),Pe=$s(),n={route:Ae.route,tokenAddr:Ae.tokenAddr,tokens:Pe,byAddr:new Map(Pe.map(e=>[e.address,e])),q:"",window:"h24",includeOa:!1,status:"Loading live quotes…",error:null,loading:!0,bagAddr:"",bag:null,bagError:null,bagLoading:!1,forkAddr:"",forkBag:null,forkError:null,forkLoading:!1,rpcOpen:!1,rpcDraft:w(),rpcMsg:null,rpcBusy:!1,menuOpen:!1,dropOpen:null,gas:null,gasLoading:!1,gasError:null,tip:null,tipLoading:!1,tipError:null,activity:null,activityLoading:!1,hexLocked:null,hexLockedLoading:!1,leagueAddr:v,leagues:null,leaguesLoading:!1},ae=document.querySelector("#app");if(!ae)throw new Error("#app missing");function ne(e){return n.byAddr.get(e.toLowerCase())}function Ze(){const e=n.q.trim().toLowerCase();return e?n.tokens.filter(s=>s.symbol.toLowerCase().includes(e)||s.name.toLowerCase().includes(e)||s.address.includes(e)):n.tokens}function $(){const e=document.querySelector("#status");e&&(e.className=`status${n.error?" error":""}`,e.textContent=n.error||n.status)}function es(){return A(h,"BP",ne(h)?.logoUrl,"tok-logo-brand",ne(h)?.logoKey)}function N(){const e=document.querySelector(".brand");e&&(e.innerHTML=`${es()}<span>BroPulse</span>`);const s=document.querySelector("#main-nav");s&&(s.innerHTML=Js(n.route));const t=document.querySelector("#mobile-nav");t&&(t.innerHTML=Zs(n.route));const a=document.querySelector("#suite-menu-host");if(a){a.innerHTML=et(n.route);const r=document.querySelector("#suite-menu");r&&(r.hidden=!n.menuOpen)}document.querySelectorAll(".nav-drop").forEach(r=>{r.classList.toggle("is-open",n.dropOpen===r.dataset.drop)})}function V(){const e=document.querySelector("#view");e&&ut({host:e,tokens:Ze(),byAddr:n.byAddr,window:n.window,includeOa:n.includeOa})}function j(){const e=document.querySelector("#view");e&&ft({host:e,bag:n.bag,bagAddr:n.bagAddr,bagError:n.bagError,bagLoading:n.bagLoading,byAddr:n.byAddr,rpc:{rpcDraft:n.rpcDraft,rpcMsg:n.rpcMsg,rpcBusy:n.rpcBusy},onCheck:s=>{n.bagAddr=s,Pt()},onRpcChange:s=>{s.rpcDraft!=null&&(n.rpcDraft=s.rpcDraft),s.rpcMsg!==void 0&&(n.rpcMsg=s.rpcMsg),s.rpcBusy!=null&&(n.rpcBusy=s.rpcBusy)},repaint:()=>U()})}function k(){const e=document.querySelector("#view");e&&St(e,{route:n.route,tokenAddr:n.tokenAddr,tokens:Ze(),byAddr:n.byAddr,gas:n.gas,gasLoading:n.gasLoading,gasError:n.gasError,tip:n.tip,tipLoading:n.tipLoading,tipError:n.tipError,forkAddr:n.forkAddr,forkBag:n.forkBag,forkLoading:n.forkLoading,forkError:n.forkError,leagues:n.leagues,leaguesLoading:n.leaguesLoading,leagueAddr:n.leagueAddr,activity:n.activity,activityLoading:n.activityLoading,hexLocked:n.hexLocked,hexLockedLoading:n.hexLockedLoading,paintHome:V,onForkSubmit:s=>{n.forkAddr=s,Ut()},onLeaguePick:s=>{n.leagueAddr=s,n.leagues=null,ie(!0)},onSuiteRefresh:()=>{n.route==="gas"?ss():n.route==="validators"||n.route==="blocks"?ts():n.route==="activity"?as():n.route==="locked"?ns():n.route==="leagues"&&ie(!0)}})}function re(){const e=document.querySelector("#rpc-float");if(e){if(!n.rpcOpen||n.route==="portfolio"){e.innerHTML="";return}e.innerHTML=Ve({rpcDraft:n.rpcDraft,rpcMsg:n.rpcMsg,rpcBusy:n.rpcBusy}),je({getDraft:()=>n.rpcDraft,setDraft:s=>{n.rpcDraft=s},setMsg:s=>{n.rpcMsg=s},setBusy:s=>{n.rpcBusy=s},getBusy:()=>n.rpcBusy,repaint:()=>U()})}}function U(){N(),n.route==="portfolio"?j():n.route==="home"?V():k(),$(),re()}function oe(e){e==="gas"&&!n.gas&&!n.gasLoading&&ss(),(e==="validators"||e==="blocks")&&!n.tip&&!n.tipLoading&&ts(),e==="activity"&&!n.activity&&!n.activityLoading&&as(),e==="locked"&&!n.hexLocked&&!n.hexLockedLoading&&ns(),e==="leagues"&&!n.leagues&&!n.leaguesLoading&&ie()}function ce(e,s){n.route=e,n.tokenAddr=e==="token"?s?.toLowerCase()||n.tokenAddr:null,n.menuOpen=!1,n.dropOpen=null;const t=e==="token"&&n.tokenAddr?Le("token",n.tokenAddr):Le(e);location.hash!==t&&(location.hash=t),oe(e),U()}function At(){Ys(),document.body.dataset.ihmbSite="bropulse",document.body.classList.toggle("is-board-loading",n.loading),ae.innerHTML=`
  <div class="shell">
    <h1 class="sr-only">BroPulse</h1>
    <header class="topbar">
      <a class="brand" href="#coins" data-route="home" aria-label="BroPulse home">
        ${es()}
        <span>BroPulse</span>
      </a>
      <nav class="nav" id="main-nav" aria-label="Main"></nav>
      <label class="search search-end">
        <span aria-hidden="true">⌕</span>
        <input id="q" type="search" placeholder="Search…" autocomplete="off" />
      </label>
    </header>
    <div class="mobile-nav" id="mobile-nav"></div>
    <div id="suite-menu-host"></div>
    <div id="rpc-float"></div>
    <main id="view-main" class="view-main" tabindex="-1">
      <div id="view"></div>
      <p class="status" id="status" role="status"></p>
      <p class="nfa">PulseChain suite (Stats · Coins · Apps). Buy → bridge, Swap → PulseX. Fork bag = state-fork airdrops. Custom RPC stays in this browser. Shared footer may count page visits for the operator — no wallets or seeds leave this page. Not financial advice.</p>
    </main>
  </div>`,ae.onclick=s=>{const t=s.target;if(!t)return;const a=t.closest("[data-drop-toggle]");if(a?.dataset.dropToggle){s.preventDefault();const c=a.dataset.dropToggle;n.dropOpen=n.dropOpen===c?null:c,N();return}if(t.closest("#menu-toggle")){s.preventDefault(),n.menuOpen=!n.menuOpen,n.dropOpen=null,N();return}if(t.closest("#rpc-toggle")){s.preventDefault(),n.menuOpen=!1,n.rpcOpen=!n.rpcOpen,n.rpcDraft=w(),N(),re(),n.route==="portfolio"&&j();return}if(t.closest("[data-chart]")){s.stopPropagation();return}const r=t.closest("[data-route]");if(r?.dataset.route){s.preventDefault();const c=r.dataset.route,l=r.dataset.token||c==="token"&&r.getAttribute("href")?.split("/")[1]||null;ce(c,l);return}!t.closest(".nav-drop")&&n.dropOpen&&(n.dropOpen=null,N());const o=t.closest("[data-window]");if(o?.dataset.window){s.preventDefault(),n.window=o.dataset.window,V(),$();return}if(t.closest("#include-oa")){s.preventDefault(),n.includeOa=!n.includeOa,n.status=n.includeOa?"Include OA on — market caps use full supply":"Include OA off — market caps exclude Origin Address share",V(),$();return}t.closest("#show-coins")&&(s.preventDefault(),document.querySelector("#coins")?.scrollIntoView({behavior:"smooth"}))};const e=document.querySelector("#q");e?.addEventListener("input",s=>{n.q=s.target.value,["home","stables","trends","bubbles","leagues","liquidity"].includes(n.route)&&U()}),e?.addEventListener("keydown",s=>{s.key==="Enter"&&(s.preventDefault(),Et(n.q))}),window.addEventListener("hashchange",()=>{const s=Re();(s.route!==n.route||s.tokenAddr!==n.tokenAddr)&&(n.route=s.route,n.tokenAddr=s.tokenAddr,n.menuOpen=!1,n.dropOpen=null,oe(s.route),U())}),U(),oe(n.route),re()}async function Ue(){n.loading=!0,document.body.classList.add("is-board-loading"),n.error=null,n.status=n.tokens.length?"Refreshing live quotes…":"Loading coin board…",$();try{const e=await Ps();n.tokens=e,n.byAddr=new Map(e.map(t=>[t.address,t]));const s=e.filter(t=>t.priceUsd!=null).length;n.status=`Live · ${s}/${e.length} quotes · DexScreener · ${new Date().toLocaleTimeString()}`}catch(e){n.error=e instanceof Error?e.message:"Board fetch failed",n.status=""}finally{n.loading=!1,document.body.classList.remove("is-board-loading"),U()}}async function Pt(){n.bagLoading=!0,n.bagError=null,j();try{n.bag=await qe(n.bagAddr)}catch(e){n.bag=null,n.bagError=e instanceof Error?e.message:"Bag check failed"}finally{n.bagLoading=!1,j()}}async function Ut(){n.forkLoading=!0,n.forkError=null,k();try{n.forkBag=await qe(n.forkAddr)}catch(e){n.forkBag=null,n.forkError=e instanceof Error?e.message:"Fork bag check failed"}finally{n.forkLoading=!1,k()}}async function ss(){n.gasLoading=!0,n.gasError=null,n.route==="gas"&&k();try{n.gas=await Fs(),n.status=`Gas · Pulse ${n.gas.pulse.gasPriceGwei.toFixed(0)} gwei · ${new Date().toLocaleTimeString()}`}catch(e){n.gasError=e instanceof Error?e.message:"Gas compare failed"}finally{n.gasLoading=!1,n.route==="gas"&&k(),$()}}async function ts(){n.tipLoading=!0,n.tipError=null,(n.route==="validators"||n.route==="blocks")&&k();try{n.tip=await Us(),n.tip.error?n.tipError=n.tip.error:n.status=`Tip · block ${n.tip.blockNumber.toLocaleString()} · ${new Date().toLocaleTimeString()}`}catch(e){n.tipError=e instanceof Error?e.message:"Tip read failed"}finally{n.tipLoading=!1,(n.route==="validators"||n.route==="blocks")&&k(),$()}}async function as(){n.activityLoading=!0,n.route==="activity"&&k();try{n.activity=await ys(16),!n.activity.error&&n.activity.blocks[0]&&(n.status=`Activity · tip ${n.activity.blocks[0].number.toLocaleString()} · ${new Date().toLocaleTimeString()}`)}catch(e){n.activity={blocks:[],rpcUrl:w(),at:Date.now(),error:e instanceof Error?e.message:"Activity failed"}}finally{n.activityLoading=!1,n.route==="activity"&&k(),$()}}async function ie(e=!1){if(n.leaguesLoading||n.leagues&&!e)return;n.leaguesLoading=!0,n.route==="leagues"&&k();const s=te().find(a=>a.address.toLowerCase()===n.leagueAddr.toLowerCase())||te()[2];n.leagueAddr=s.address;const t=ne(s.address)?.priceUsd??null;try{n.leagues=await Vs(s.address,s.symbol,t),n.leagues.error||(n.status=`Leagues · ${s.symbol} · top ${n.leagues.holders.length} · ${new Date().toLocaleTimeString()}`)}catch(a){n.leagues={token:s.address,symbol:s.symbol,priceUsd:t,holders:[],buckets:[],at:Date.now(),error:a instanceof Error?a.message:"Leagues failed"}}finally{n.leaguesLoading=!1,n.route==="leagues"&&k(),$()}}async function ns(){n.hexLockedLoading=!0,n.route==="locked"&&k();try{n.hexLocked=await Os(),!n.hexLocked.error&&n.hexLocked.lockedHearts!=null&&(n.status=`Locked · ${g(n.hexLocked.lockedHearts)} HEX · day ${n.hexLocked.currentDay}`)}catch(e){n.hexLocked={address:v,lockedHearts:null,currentDay:null,at:Date.now(),error:e instanceof Error?e.message:"HEX locked failed"}}finally{n.hexLockedLoading=!1,n.route==="locked"&&k(),$()}}async function Et(e){const s=e.trim();if(!s)return;if(/^\d+$/.test(s)){window.location.assign(b.scanBlock(Number(s)));return}if(/^0x[a-fA-F0-9]{64}$/.test(s)){window.location.assign(`${b.scan}tx/${s}`);return}if(/^0x[a-fA-F0-9]{40}$/.test(s)){const r=s.toLowerCase();if(n.byAddr.has(r)){ce("token",r),n.status=`Token · ${T(r)}`,$();return}window.location.assign(b.scanAddress(r));return}const t=s.toLowerCase(),a=n.tokens.find(r=>r.symbol.toLowerCase()===t||r.symbol.toLowerCase().includes(t)||r.name.toLowerCase().includes(t));if(a){ce("token",a.address),n.status=`Matched ${a.symbol}`,$();return}n.status=`No board match for “${s}” — try Dex or Scan`,$(),window.location.assign(`https://dexscreener.com/search?q=${encodeURIComponent(s)}`)}bs().finally(()=>{At(),Ue(),setInterval(()=>{Ue()},9e4)});

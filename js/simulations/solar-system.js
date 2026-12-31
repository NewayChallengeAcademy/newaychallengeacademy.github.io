/* Neway | Planet and moon explorer. No remote tiles or graphics dependencies.
   Orbital elements at J2000, sidereal days, years and satellite periods:
   https://ssd.jpl.nasa.gov/planets/approx_pos.html (table 1)
   https://ssd.jpl.nasa.gov/planets/phys_par.html
   https://ssd.jpl.nasa.gov/sats/elem/
   This is a classroom time model. We hold the ellipse fixed and exaggerate
   body sizes and compress distances for visibility. */
(() => {
  'use strict';
  const TAU=Math.PI*2, rad=Math.PI/180, wrap=a=>((a%360)+360)%360;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const worlds=[
    // name, color, rotation (days), orbit (years), obliquity, a, e, i, L, perihelion, node, moons, observation
    ['Mercury','#b6ada3',58.6462,.2408467,.034,.3871,.205636,7.005,252.25,77.458,48.331,[],
      'Look at the Sun from above. Mercury speeds up near the Sun and slows down as it moves away.'],
    ['Venus','#eeb771',-243.018,.615197,177.36,.723336,.006777,3.395,181.979,131.602,76.68,[],
      'One spin takes longer than a year on Venus. Its spin also runs backwards compared with Earth’s.'],
    ['Earth','#61b9ff',.99726968,1.0000174,23.44,1,.016711,0,100.465,102.938,0,
      [['Moon',27.322,5.16,'#dad8d3',34]],
      'Follow the Moon across the sky. A complete orbit takes just over 27 Earth days. Earth spins many times during that trip.'],
    ['Mars','#ee8355',1.025957,1.880848,25.19,1.52371,.093394,1.85,-4.553,-23.944,49.56,
      [['Phobos',.3187,1.1,'#c7afa0',20],['Deimos',1.2625,1.8,'#d6cbba',202]],
      'Watch the inner moon, Phobos. It circles Mars more than three times during a single Martian spin.'],
    ['Jupiter','#e6ae85',.41354,11.862615,3.13,5.202887,.048386,1.304,34.396,14.728,100.474,
      [['Io',1.769,0,'#f6d365',28],['Europa',3.551,.5,'#ecddbd',148],['Ganymede',7.1556,.2,'#c0b5a4',317],['Callisto',16.6904,.3,'#b2a8a3',210]],
      'Watch Io, Europa and Ganymede. For each trip Ganymede makes, Europa makes about two and Io makes about four.'],
    ['Saturn','#e7c68e',.44401,29.447498,26.73,9.53668,.053862,2.486,49.954,92.599,113.662,
      [['Enceladus',1.37,0,'#e9f5ff',195],['Rhea',4.518,.35,'#c2bab3',51],['Titan',15.9454,.3,'#edb66a',340]],
      'Change the view angle to see the gaps in Saturn’s rings. The rings are made of countless pieces of ice and rock.'],
    ['Uranus','#91dfef',-.71833,84.016846,97.77,19.18916,.047257,.773,313.238,170.954,74.017,
      [['Ariel',2.52,.04,'#e4deda',245],['Titania',8.7059,.1,'#ccbab0',47],['Oberon',13.463,.1,'#afa9b1',159]],
      'Find the spin axis. Uranus is tilted so far that it turns almost on its side. Its large moons follow that tilt.'],
    ['Neptune','#688ffa',.67125,164.79132,28.32,30.0699,.00859,1.77,-55.12,44.965,131.784,
      [['Triton',5.8792,157.3,'#dfd7ce',154]],
      'Watch Triton travel in the opposite direction to Neptune’s spin. Astronomers call this a retrograde orbit.']
  ].map(([name,color,day,year,tilt,a,e,i,L,peri,node,moons,story],id)=>({
    name,color,day,year:year*365.25,tilt,a,e,i,L,peri,node,moons,story,id
  }));

  // Solve M = E − e sin(E). True anomaly measures the angle from perihelion.
  function orbit(p,t){
    const M=wrap(p.L-p.peri+t*360/p.year)*rad;
    let E=M;
    for(let k=0;k<5;k++)E-=(E-p.e*Math.sin(E)-M)/(1-p.e*Math.cos(E));
    const theta=Math.atan2(Math.sqrt(1-p.e*p.e)*Math.sin(E),Math.cos(E)-p.e);
    return {angle:wrap(theta/rad),distance:p.a*(1-p.e*Math.cos(E))};
  }
  function meanFromAngle(p,a){
    const E=Math.atan2(Math.sqrt(1-p.e*p.e)*Math.sin(a*rad),p.e+Math.cos(a*rad));
    return wrap((E-p.e*Math.sin(E))/rad);
  }
  function random(seed){
    return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  }
  function disc(ctx,x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
  }
  function halo(c,x,y,r,inner,outer='transparent'){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,inner);g.addColorStop(1,outer);disc(c,x,y,r,g);
  }
  const W=1024,H=512;
  // Public-domain Natural Earth 1:110m land, simplified to a quarter degree.
  // Each polygon holds signed x/y deltas with five payload bits per character.
  const shores="c]oi@DG`@?LDa@AKDGA;eDki@NARHS?MCAC;u`@_i@MGAGx@G\\@ABQ@KDKH[?;uM{g@S?TCF@?BIA;gSog@Q?CCb@?JBY?;{Zgg@ACBE\\ACBV?GDO?ALCBKAIM;k]qe@N?NE@CEELANKWKIK?GCCAIf@O^CDCt@?WECCT?JC?EIA?CKAmBMUECCIBy@Fw@AODaBFHB?Bn@A?HC@W@o@Jg@@]DMDABF@a@HOHUC?BE@G?ACe@@CCGBw@HM?IEI?KDI?CCEBQ@YAGEc@@g@DMHg@IG@ABs@JGAKDM?ABKBO@UC?Ca@I[B_@CEI@CLCACG?FGECG?MBQN_@@IHO@GDe@?E@CDEEGAc@@KCWBGAWL[KaAFGEi@CKDuA?M@AFEAEIGAu@@c@Mg@CCBSGS?CCWEc@?_@GNOH?`@O@IIIM?CCh@CNM_@Ki@ECCWAECU@_@C?i@~xA??h@GBMAKBICKB_@?w@Iu@@u@Ck@B?B\\?t@DEL^Fo@A[BEBVF^?\\DDB@Fc@?ECM?]FK?BDA@{@B[D{BAm@DMGG@]Eu@?EBVFDH[ASEq@?K@EDOEI@ECSASB_@ES@s@H@HFH?DGD@HGDo@RWDCAHE;a[}b@IEKABCJ@PC^JJH]IEFGBKI;k]gb@EC@CJA@BFCBBIBEAEB;q}@}a@J??FMA@E;kpAu_@ECKBCA@QB@DED@HP?BE?;gwAw_@IA@GHGACJCFMHERB@BCDa@REJEBAC;swAq^EG?DCAAEECE?CBCABKD?HODCBBCD@BHBEDAHNVKEAG;wuAa[@ANHDHKEKK;qxAyYCC@CF?@BGB;yxAuYD?KD?CDA;wuAgYAEB??FAA;ox@{XCQ@ABB@SRw@JCJBDVADC?CLBNCHSFQXEK;{oA}XCEG?Kc@QKGMA@ECAGQS@ICE?GBI?KLOHU?GLANIHB?BJEH@PFFLF@C@@DJEIJ@DJG@GNPA@VFf@ENEBGR@XIH?LD?DE@?LRj@CC@FEEDREN?EMJe@HKJ?FEDCEAHCAADMJE@IGIAGROB?BD@[GIBCC@EDABMe@UEBEP@HCRCBGO?G;otAcXCAD?BBEA;ejAaXLDG@EG;etA}WF??BGC;mtA{W@ADD@DC?EI;ckAaXF?CFWFAAPGBE;oiAoWGAACRAIF;wjAoW@ET?EBIAGB;_tAqWJB@BMG;ksAiW@ADFGE;cgAeWOAABg@MHCFBFA`@DVFEDI?IE;umAaWBE?HC??C;_sAeWBADF?FIM;_rA{VLENBK@ABACC?GD@BE?@I;ykAkVBADBIA;slAgVAEJBHAADQA;irAsVBA@FLFA@IEGI;qmAyUAKGCEFOBq@OKMMCACFAAE[WDANBJHBFH@JCAEDAL@DDF@@CJ?CFE@DLTFJFDC@DDBMBJ?BDD?BBODKCAC;ikAcUDGDAZ?@EGGQF?CLGGI@AGMBCBBCDH?BLDAASH?CF@FB?@DCBCRIFWAGDAA;elAeU?GD?CGBABTCB?CEC;mfA}VF?PJ^n@X\\QAYYG?ECIK@EEAAEKI@U;oiAaUGEHA@KFE@SJ?@BD?BBHC@BJ?@JFF?LEDKA?FM@KNGBIJGC?CKCNQEK;skAkS@QBFBCCE@CHD?FDBJEAFIDACGDE??DECAE;i`A}SFABDCVKQ?GBA;w\\_SF?ADE@?G;_kA}RFIBFCFC?@EEF?G;siAeSHGQVAEHI;ojAoRGEFE?J;kkAmRAID@AGB?BHE@DDIA;kjAgR@EFHG?AC;ijA{PG?AKDG?MQC?IFF@ADBH?ADFBEZC?;s[}PLAABKA;wXaQD?BDOADC;{YqPM@SKR?DGDDLAB@ABO?B@?BD@G?;qgAyPDCD@AHM@AADG;cEwPB??HIEDC;_EiPBA@BEA;qDePB?ABAC;aXyOKA_@SZAEDH@BDVDB@C@F?LGB@UHSC;sXqOFDADEK;ijAyOBEDJKLCADQ;wX{N@CBFEC;umA}LBGB@DED@?BEBM@;st@qLJIDBQD;}q@qLCCE@ICT@AB;{o@}KBMRF?DW?;in@eKCE?IFABNG@;goAeLBGACBCVEJGD@?D^CGEHQBBADD@@DSJCDY?GLECOJEVG@EK?EFG?G;kn@}J@EB??HE@?E;_pAmJCAEBAIJADGLDBIF?@FCDI@CNOI;a\\{IM?DCJB@@C@AC;q\\gITDM?GE;cMkIBALB@BRHA@SCQM;}]yHBGCBEA@CQA@EE@?OH?AFJEB?EBF@VA@BE@B@OPKFACDC;yJ_HG?@GEENJ?BCA;}oAyHGMJ@DKGG?CDBDEAf@DFAHEB@BC?G[;ij@mHXCEFBHQHE?GEBEACDG;eo@sGDEFB?BI@CC;wEgGFADDQBACDC;gk@yFFIO@@GDEG?SWIADGCCFCZ?BCLAB@QHJ?@BG@BBADK??BLD@FBCDJINO?;sBoFDAHBG@GC;eX}EBCB@ABEA;oWyEFCF@EBIA;aAqEWCT?@B;uVaEACg@KFANBRG@DJAGBALE?;kh@{D@EICJG\\E^BGBPBM??BN?CDK@MEKBIAKBM?;aYuDHA@BCDE?GA?CDA;g@{DEA@DU?MGFCJ??GBAh@HD@A@HACABC?^g@M?E;aTgDT?HBKDMCEE;_yAyCH@IB?E;IwCHA?DSAHA;kUcD?GIDIE@EGCMJ?HWAIC?CDCEE@CLCR?JMHEJ?DC?CRGJO?GKAGMI@o@OU?@GGOKGE@EFBLDBUFCD?DNJIFDRa@@SIMAAOKEKBMJWY@Ec@KAGE?CC?G`@Or@?b@[c@RK?ECDECMICM@GF?EEAHEPCNID?@FMDT?ACVGDEAIC?@BAC\\EM?NA@GDEBBCGFIADB@?F?ID@EACSBEHATOHMK]?EDIB@?BB?FL?FFJJAHDVAAGFAJDVARMBm@MYKCM@ODCLYBAEDC@OB@?ODC_@?GAEEB_@KOIAKDG?MEGDEJK@MHCGD?CCBIAEEDBHIBADCEIC?CO@IEEDQ?DAACMC?GMCCISGS?MKC?EQCA?EDEAAOA?GEDUGCIc@?UOMCEOFSVYBe@La@DA@ETAVMFKAEBKX[JQHCTBDB?CIECMFIJCV??OBAP??GI?ACFADE@KF?DC@EMG@GHCBGJGGKLADC@EJ@RHBZAFGDJ@GFCLGCCNDB@IB?CXCD@NMXAJ?\\CFGp@@Xl@ZBFA@Zp@JFABBFMN@B@CDB?HC?CLID@@C??FC?EF@VFH?DF@FECEFA?BHBBADBDFB??B@CDB@JLJC?BBFARDZPHCN@^NJ@NL@BCFDHRRFBADVRFPB@H?AIY[ESC?EGBC@DNH?HTLE@?BLLHTHFNBNXHH?DDBCr@DJA@KCCGA@BLTJN@BFABJB?DHDBFF@@DLLT@VH`@BVFHAAE\\EAJI@@@JCBEJEECVI@CVKD@TGNAYJI?UJEJHCJB@C@BLAAFN?JD?BDBKLKAQDDDE@NCP@J@JF[DE??CO?DD`@JCDW@IFk@FuAIQ@o@IWDKAYDECE@?BE?MGIDAEU@i@GG@ICHCi@?GCIBF@CBO?OEUAW??DSA@GEDE?CFFDH@?HIDIASKFCOA;mOgCBAQ@KCGBGAEGC@DFG@OCGM[G?CL?ECBAZBx@EBBP@HDe@@j@@BBS@Z@MHSBGA;{QcCFEJDS?;}XgCZAHBABU?ME;kVeCEEGDSBMG@EWD[GACM@[GMILCw@OPMTJHA@CWICG@E\\FSMT@l@RVCD@CD_@@?DIF@B\\HC@TFBCL?`AFGBJ?@FEF]BDC;}RaCYAFCKC@ERCXHO@FBIB;{oAeC\\?GBI?KC;uTiCFEH?BJKD_@CTG;{MsCRCVDONFB[@_@AOE\\GHG;uqAwBTANBA@c@C;sTwBDCRBCBK@IE;gpAsBDEh@ANDCDI@q@E;kSiBECBIT?ADLA?D_@B;}PmBCCM@ACBCz@CODn@?QHWAMEM?JFO@AC;kz@yC\\?@BN@?BG@?BOFF?SF@@k@Hw@DCCx@IVGVO?EOE;iTgBYAEA@CMC_A@KEPCrA@BH^DABOA;}NaB?EDCl@C]JU@;wfAgBAC]@YG@Cb@GSCG@CEOBYAACa@??D]AOGBCUIGFY?OCEBKABFI@gACEEUE_@@UC?EIAu@?MEI@DDC@i@?UCKC?_@RCOOP?ZEZMHBTEBBDCJ?JK?CIA@IDABEACLC@GJA@GJGHb@CHEB?BK@k@XEHH?BETIDHRARMEC\\C?DJ@HCp@Av@a@WGCBI?IIAEFGBUJK@ETQNIHBPI@GFEHC?CMMAE?GBERC?HBFE@FFF?EJHBXGIJBB`@QCEG??CEAGBKAACJA@EJGGEMS?EDAEG?EXc@TMH?BCB@NGF?@IB?@HH@LGDG@EKQMKA[^YBDADJDLNF?ADF?Da@C?ISICIK@GGSD?NJJ\\JN@EC\\Jj@NIF@AHFNABD?DFDNF?@GH@NC?ENITS?CNCBm@B??GFADGFF@HJR@LFJDX?NJCD@HFCBPJ@DFDd@CVBF@BHB@LEXHJRNAEQKG@EEIAHCAAMQ?QRCQOEGIHMDA?IHC?CHA?CBAPC@GTEDEb@KD@BNBBAJFFDLHDHZFBLXFBAJFMLNSe@GG@GIEE]GCEO_@[?CBAIIU@_@HCALg@LSHKRMX[B?J_@EA@MIQA_@HONETQEQ?OVMCCDSX[XMX@RGH@DNADT^Hl@B@N\\?PEPIJ?HDFAHHZNNHNGX@JFFRCLNR?\\KTBXGFB^V@HJNHBDF?FDHEDCL?TDF?FC@CJGDCLE@CHUHGF@HCHCDMDGLKCQ?]HeAD?CE@BGCADOC?ACa@GCEYIGD@DGFQ?ACMAAC]EGD]CEBKVAHBBCBJ?PEDDH??CD?NBJJCDBBGFK?CDOAGDI@M?WGO?IBAB@Dd@RKFBBK@@@XCDC?CKA@CF?HED@ABF@GB@@J@?BFAHIAAF?@IBC?MGA@AH?HE@BF@HAECBAD?BB?ECC@AGE?CF@CCDACED?D@JVDB?JBBVHFJD@@C?DD@FAAKUOE??CSI@CJD@EEAHKBNLHD?LFDD@FL@NGN@JC?GFEHAFMACPON?JEDFRAAJB?@HC@AJ@HBBKDo@ACBANLJJB?DW?BFGCQFCDOBGJQDGAEBDJ?FCBOD@IE?@CB@BEAGGCKBKE[FQAKD@JCDG@EEE?CJF?@De@@GBFBL?ZEBDF@AFBDCDYLE?@BHBLARQNEDKMIFGFADUH@DEFA@FRXLIJAHBDZk@Ra@Xc@N]BKD]@WEHAGEIBKEUA]GECAEHCJAh@DKEAKOEABDBEBQEG@DDQFOCCDDBCDDBUACCHA?CEA{@NE?FCIAEBM?KBIEGDFBC@c@C[IEBFDH@ABBFYNSAACFEGG@KICRQI?KBGFBBCDH?@DGFJDOB@DGCBGG?@BKBQ?MCFD?Hq@@DBa@HsADIDQBMCH?QA;mPaBX?QBKABA;er@aBPAL@E@D@Q@ACKA;aT_BJAJFYA@C;_S}AAAJ?^BG@HBe@CEC;gfA}Aj@AMH_@C@C;qp@qAYERCBEF?BGF?PDG@ZFDF}@?;kr@kAOCJCn@?TDe@?GBSA;yx@kA\\CF@C@P?]?KBKA@A;_eAwAf@?LBDDH?e@Fa@K@E;gVqAICXG^?FBEDLALFKDG?B@Q?e@GEC;{Zw@e@?OA@Cl@EQ?l@Ml@CK?DAEC`@IMCRCfA@?BM@BDYCHDL?WFNF[AMBz@@ND@Bc@@KBQCEBYBuAA;ge@s@q@ENChA?CAcA?GAHC{@DWACCb@GX?Q?NK?GIEXAOEAEH?KGP?GC@ATAIC?CR?SECELANFAEFC_@?j@Mf@EZMZCFEBIJE?MDGH?JDN?^Z?FJDCDDBGFKBEHTEH@?DCBUAJDTBGDRPH@?Bf@Df@AVFe@Br@B?B{@FC@T@EBg@DBBk@Ba@ASBo@ERBABYBcAB_AA;";
  function landMask(ctx){
    ctx.fillStyle='#fff';
    for(const path of shores.split(';')){
      if(!path)continue;
      let at=0,x=0,y=0;
      function delta(){
        let n=0,shift=0,b;
        do{b=path.charCodeAt(at++)-63;n|=(b&31)<<shift;shift+=5}while(b>31);
        return (n&1)?-((n+1)>>1):n>>1;
      }
      ctx.beginPath();
      while(at<path.length){
        x+=delta();y+=delta();
        ctx.lineTo(x*W/1440,y*H/720);
      }
      ctx.closePath();ctx.fill();
    }
    return ctx.getImageData(0,0,W,H).data;
  }
  // Periodic fractal noise. The first and last columns meet on the far side.
  function weather(rand){
    const out=new Float32Array(W*H);
    for(let cell=64;cell>=1;cell>>=1){
      const columns=W/cell, rows=H/cell;
      const field=Float32Array.from({length:columns*(rows+1)},()=>rand()-.5);
      const weight=Math.pow(cell/64,.57);
      for(let y=0;y<H;y++){
        const row=Math.floor(y/cell)*columns;
        const fy=(y%cell)/cell,ty=fy*fy*(3-2*fy);
        for(let i=0;i<columns;i++){
          const n=row+i,m=row+(i+1)%columns;
          const a=field[n]*(1-ty)+field[n+columns]*ty;
          const b=field[m]*(1-ty)+field[m+columns]*ty;
          for(let j=0;j<cell;j++){
            const t=j/cell;
            out[y*W+i*cell+j]+=weight*(a+(b-a)*t*t*(3-2*t));
          }
        }
      }
    }
    return out;
  }
  function makeTexture(p){
    const surface=document.createElement('canvas');surface.width=W;surface.height=H;
    const c=surface.getContext('2d',{willReadFrequently:true});
    const rand=random(1764+p.id),f=weather(rand),land=p.id===2?landMask(c):null;
    const image=c.createImageData(W,H),d=image.data;
    const palette=[
      [152,143,130],[238,175,90],[25,96,180],[190,93,55],
      [212,173,138],[229,197,137],[129,209,218],[45,98,192]
    ][p.id];
    for(let y=0,k=0;y<H;y++){
      const lat=90-y*180/H,polar=Math.abs(lat);
      for(let x=0;x<W;x++,k++){
        const n=f[k],a=f[(k+151307)%(W*H)],grain=(rand()-.5)*12;
        let [r,g,b]=palette;
        if(land){
          const lon=x*360/W-180;
          if(land[k*4+3]>100){
            const dry=clamp((14-Math.abs(polar-23))/10+a+(lon>-20&&lon<64&&lat>9?.32:-.35),0,1);
            const ice=clamp((polar+8*n-65)/12,0,1);
            r=62+145*dry+140*ice+n*41;g=124+49*dry+90*ice+n*55;b=76+39*dry+142*ice+n*42;
          }else{
            r=12;g=76+24*n+13*a;b=158+27*n+21*a;
            if(land[(k+2)*4+3]>100||land[(k+W)*4+3]>100){g+=62;b+=26}
          }
          const swirl=f[((y+Math.round(10*Math.sin(x*.02454)+n*10)+H)%H)*W+x];
          const cloud=clamp((swirl+.4*a-.24)*2.3,0,.92);
          const white=Math.max(cloud,clamp((polar-76+8*a)*.13,0,1));
          r+=(244-r)*white;g+=(249-g)*white;b+=(255-b)*white;
        }else if(p.id>=4 || p.id===1){
          const v=y+.9*Math.sin(x*TAU*3/W+y*.05)+n*7+a*1.2;
          const band=Math.sin(v*.122)+.37*Math.sin(v*.52)+.24*Math.sin(v*1.6)+.26*Math.sin(v*.042);
          const fade=p.id===4?1:p.id===5?.48:p.id===6?.15:.36;
          let tint=(band*29+n*26+Math.sin(v*.26)*7)*fade;
          if(p.id===4){
            const storm=Math.hypot((x-598)/42,(y-314)/21);
            if(storm<1.35){
              const edge=clamp((1.35-storm)*5,0,1);
              tint+=14*Math.cos(22*storm)+22*edge;
              const rust=clamp((1-storm)*6,0,1);
              g-=80*rust;b-=83*rust;
            }
            if(polar>52)tint-=(polar-52)*1.6;
          }
          if(p.id===7)tint+=Math.max(0,Math.sin(v*.15)+a-.96)*99;
          if(p.id===1)tint+=22+32*n;
          r+=tint*.86;g+=tint;b+=tint*1.22;
        }else{
          const rugged=n*67+a*22+(p.id===3&&n<-.16?-32:0);
          r+=rugged;g+=rugged*.81;b+=rugged*.66;
          if(p.id===3&&polar+n*6>77){r=240;g=224;b=214}
        }
        d[4*k]=r+grain;d[4*k+1]=g+grain;d[4*k+2]=b+grain;d[4*k+3]=255;
      }
    }
    c.putImageData(image,0,0);
    if(p.id===0||p.id===3){
      for(let i=0;i<(p.id?470:1700);i++){
        const x=rand()*W,y=rand()*H,r=1+Math.pow(rand(),6)*(p.id?8:15);
        disc(c,x,y+1,r,'#fffbe832');disc(c,x,y,r,'#26121845');disc(c,x+.6,y+.8,r*.79,'#d99a632a');
      }
    }
    return c.getImageData(0,0,W,H).data;
  }

  // Inverse orthographic projection. Cache normals, longitude and light
  // per pixel when the camera changes. During playback only longitude moves.
  function globe(p,size,elevation,texture){
    const sphere=document.createElement('canvas');sphere.width=sphere.height=size;
    const c=sphere.getContext('2d'),image=c.createImageData(size,size),pixels=image.data;
    const index=new Int32Array(size*size),light=new Float32Array(size*size),haze=new Float32Array(size*size);
    const s=Math.sin(p.tilt*rad),co=Math.cos(p.tilt*rad),se=Math.sin(elevation),ce=Math.cos(elevation);
    const atmosphere=[.1,.41,1,.24,.16,.2,.6,.69][p.id];
    for(let y=0,j=0;y<size;y++)for(let x=0;x<size;x++,j++){
      const u=2*(x+.5)/size-1,v=1-2*(y+.5)/size,z2=1-u*u-v*v;
      if(z2<=0)continue;
      const z=Math.sqrt(z2),north=v*ce+z*se,front=z*ce-v*se;
      const lat=Math.asin(clamp(u*s+north*co,-1,1));
      const lon=Math.atan2(u*co-north*s,front);
      const i=Math.floor(W*(lon/TAU+.5))%W, row=clamp(Math.floor(H*(.5-lat/Math.PI)),0,H-1);
      index[j]=row*W+i;
      const sun=-.81*u+.32*v+.49*z;
      light[j]=.055+1.05*Math.pow(Math.max(0,sun),.68);
      haze[j]=atmosphere*(.45+Math.max(0,sun))*Math.pow(1-z,3);
      pixels[j*4+3]=clamp(z2*size*.28,0,1)*255;
    }
    let previous=NaN;
    return angle=>{
      const shift=Math.round(-angle*W/360);
      if(previous===shift)return sphere;
      previous=shift;
      for(let j=0,k=0;j<index.length;j++,k+=4){
        if(!pixels[k+3])continue;
        const at=index[j],a=((at&~1023)|((at+shift)&1023))*4;
        const l=light[j],f=haze[j];
        pixels[k]=texture[a]*l+86*f;
        pixels[k+1]=texture[a+1]*l+165*f;
        pixels[k+2]=texture[a+2]*l+268*f;
      }
      c.putImageData(image,0,0);return sphere;
    };
  }

  function sky(width,height,density){
    const stars=document.createElement('canvas');
    stars.width=width*density;stars.height=height*density;
    const c=stars.getContext('2d');c.scale(density,density);
    const rand=random(943);
    c.fillStyle='#030817';c.fillRect(0,0,width,height);
    halo(c,width*.24,height*.25,width*.72,'#16487390');
    halo(c,width*.84,height*.8,width*.52,'#3431686b');
    for(let j=0;j<width*1.55;j++){
      const x=rand()*width,y=rand()*height,r=.15+rand()**5*1.1;
      if(r>1.07)halo(c,x,y,r*4,'#71cbff66');
      disc(c,x,y,r,rand()>.875?'#ffe4bcdd':'#e2f4ff'+(45+Math.floor(rand()*180)).toString(16));
    }
    return stars;
  }
  function smallSphere(c,x,y,r,color){
    const g=c.createRadialGradient(x-r*.46,y-r*.32,0,x-r*.37,y-r*.23,r*1.35);
    g.addColorStop(0,'#fff5dd');g.addColorStop(.3,color);g.addColorStop(.75,'#292634');g.addColorStop(1,'#060718');
    disc(c,x,y,r,g);
  }
  const preview=()=>({art:`<defs><radialGradient id="ny-jove" cx=".31" cy=".25" r=".76"><stop stop-color="#fff6d7" stop-opacity=".5"/><stop offset=".54" stop-color="#7e5944" stop-opacity="0"/><stop offset="1" stop-color="#110f20"/></radialGradient></defs>
    <rect width="500" height="300" fill="#07142c"/>
    ${Array.from({length:110},(_,j)=>`<circle cx="${j*153%500}" cy="${(j*j*17+j)%300}" r="${.5+j%3*.4}" fill="#d5edff" opacity=".65"/>`).join('')}
    <g transform="translate(239 147) rotate(-16)">
     <circle r="93" fill="#e1bf97"/>
     ${Array.from({length:37},(_,j)=>{const y=j*4.8-86,x=Math.sqrt(86**2-Math.min(y*y,86**2));return `<path d="M${-x} ${y}q${x} 10 ${2*x} 0" fill="none" stroke="${['#cb905e','#ffdeab','#884f39','#f2cda4','#f2ceab'][j%5]}" stroke-width="${3+j%4}"/>`}).join('')}
     <ellipse cx="15" cy="28" rx="17" ry="9" fill="#b56045"/><circle r="93" fill="url(#ny-jove)"/>
     <path d="M-94 -48C-330 -30 -205 57 0 57S320 -30 94 -48" fill="none" stroke="#bccfff" stroke-width="1.5"/>
     <circle cx="126" cy="46" r="13" fill="#ddd3bd"/><circle cx="-161" cy="-29" r="9" fill="#ffa852"/>
    </g>`});
  function mount(root){
    root.innerHTML=`<section class="ns orrery" aria-label="Solar system explorer">
      <header class="ns-heading"><div><small>Solar system</small><h2 data-world></h2></div>
        <button class="ns-soft" data-reset type="button">↺ Reset</button></header>
      <div class="orb-worlds" role="group" aria-label="Choose a planet">
        ${worlds.map(p=>`<button type="button" data-id="${p.id}" style="--world:${p.color}"><i aria-hidden="true"></i>${p.name}</button>`).join('')}
      </div>
      <div class="orb-layout">
        <div>
          <div class="orb-window">
            <canvas role="img" aria-label="Solar system model"></canvas>
            <div class="orb-head"><b data-mode-title></b><span data-clock></span></div>
            <div class="orb-play"><button type="button" data-play></button>
              <label>Speed <select aria-label="Playback speed" data-speed>
                <option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="2">2×</option><option value="4">4×</option>
              </select></label>
            </div>
          </div>
          <p class="orb-caption"></p>
        </div>
        <div class="orb-options">
          <div class="orb-views" role="group" aria-label="View">
            <button type="button" data-view="spin">Spin</button>
            <button type="button" data-view="moon">Moons</button>
            <button type="button" data-view="solar">Sun &amp; orbits</button>
          </div>
          <label class="orb-moons">Follow <select data-satellite aria-label="Follow a moon"></select></label>
          <div class="orb-figures"><div><small data-a></small><b data-first></b></div><div><small data-b></small><b data-second></b></div></div>
          <label class="ns-control"><span><b data-angle-name></b><output data-reading></output></span>
            <input data-angle type="range" min="0" max="360" step=".5" value="0"></label>
          <label class="ns-control"><span>View from above <output data-camera></output></span>
            <input data-tilt type="range" min="0" max="90" step="1" value="18"></label>
          <div class="orb-toggles">${[['tracks','Paths'],['guides','Angles'],['names','Labels']].map(([id,name])=>`<label>${name}<span class="glass-switch"><input type="checkbox" role="switch" data-${id} checked><span aria-hidden="true"></span></span></label>`).join('')}</div>
          <p class="orb-tip"></p>
        </div>
      </div>
      <details class="orb-source"><summary>How the model works</summary>
        <p>Drag left or right to change the angle. The view slider moves from the side (0°) to above the orbital plane (90°). At 1×, one spin takes 12 seconds, one selected moon orbit takes 28 seconds, or one selected year takes 40 seconds. Fast spins can appear to reverse at high speeds. Pause and move the slider to inspect a single step.</p>
        <p>One clock drives all bodies. Planets follow simplified Kepler ellipses based on J2000 elements. The solar view compresses orbit spacing and enlarges bodies. Angles start at each planet’s nearest point to the Sun. The Earth orbit uses the Earth–Moon barycenter.</p>
        <p>Close-ups show the axial tilt and selected moons on circular paths. Moon sizes, spacing, orbital planes and starting positions are illustrative. The spin and satellite angles start at a model reference, not a sky position for today. Light comes from the upper left. Textures are illustrations with coastlines from Natural Earth.</p>
        <p>NASA/JPL · <a href="https://ssd.jpl.nasa.gov/planets/phys_par.html" target="_blank" rel="noopener">Planet data</a> · <a href="https://ssd.jpl.nasa.gov/sats/elem/" target="_blank" rel="noopener">Moons</a> · <a href="https://ssd.jpl.nasa.gov/planets/approx_pos.html" target="_blank" rel="noopener">Orbits</a></p>
      </details>
    </section>`;
    const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
    const canvas=q('canvas'),ctx=canvas.getContext('2d',{alpha:false}),angle=q('[data-angle]'),tilt=q('[data-tilt]');
    const play=q('[data-play]'),satellite=q('[data-satellite]'),speed=q('[data-speed]');
    const paths=q('[data-tracks]'),names=q('[data-names]'),guides=q('[data-guides]');
    const reduce=matchMedia('(prefers-reduced-motion:reduce)');
    let p=worlds[2],view='spin',time=0,moon=0,frame=0,last=0,visible=true,playing=!reduce.matches,dead=false;
    let width,height,density,stars,texture,renderBall,geometryKey='',hits=[],lastInfo=-1,drag;
    let ringLayers=null,atEnd=false;
    const solar=()=>view==='solar',moonMode=()=>view==='moon';
    const period=()=>solar()?p.year:moonMode()?p.moons[moon][1]:Math.abs(p.day);
    function angleAt(){
      if(solar())return orbit(p,time).angle;
      return wrap(time/period()*360+(moonMode()?p.moons[moon][4]:0));
    }
    function text(selector,value){
      const el=q(selector);if(el.textContent!==value)el.textContent=value;
    }
    function controls(){
      for(const b of all('[data-id]'))b.setAttribute('aria-pressed',+b.dataset.id===p.id);
      for(const b of all('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===view);
      q('[data-view=moon]').disabled=!p.moons.length;
      q('.orb-moons').hidden=!moonMode();
      satellite.innerHTML=p.moons.map(([name],i)=>`<option value="${i}">${name}</option>`).join('');
      satellite.value=String(moon);
      const subject=moonMode()?p.moons[moon][0]:p.name;
      text('[data-world]',p.name);
      text('[data-mode-title]',solar()?'Around the Sun':moonMode()?subject+' · '+p.name:'Rotation');
      text('[data-angle-name]',solar()?'Orbit angle':moonMode()?subject+' angle':'Spin angle');
      text('[data-a]',solar()?'From the Sun':moonMode()?'One orbit':'One spin');
      text('[data-b]',solar()?'Orbital tilt':moonMode()?'Mean motion':'Axis tilt');
      const days=period();
      if(!solar())text('[data-first]',days<2?(days*24).toFixed(2)+' h':+days.toFixed(3)+' days');
      text('[data-second]',solar()?p.i.toFixed(2)+'°':moonMode()?+(360/days).toFixed(1)+'°/day':p.tilt+'°');
      text('.orb-tip',solar()?`One year on ${p.name} lasts ${p.year>740?+((p.year/365.25).toFixed(2))+' Earth years':p.year.toFixed(1)+' Earth days'}. The blue arc starts where ${p.name} is closest to the Sun.`:p.story);
      const moonCount=p.moons.length;
      text('.orb-caption',solar()?'Tap a planet to follow it. Orbit spacing is compressed.':(moonCount?'Shown with '+p.moons.map(m=>m[0]).join(', ')+'.':'This planet has no moons.')+' Sizes and distances are illustrative.');
      canvas.setAttribute('aria-label',solar()?'All eight planets orbit the Sun. Following '+p.name+'.':p.name+' turning on an axis tilted '+p.tilt+' degrees. '+q('.orb-caption').textContent);
      lastInfo=-1;
    }
    function line(points,color,w=1,dashed=false){
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(dashed)ctx.setLineDash([3,4]);
      ctx.stroke();if(dashed)ctx.setLineDash([]);
    }
    function label(x,y,t,c='#e8f4ff',bold=false){
      const size=clamp(width/42,11,14);
      ctx.font=(bold?'700 ':'500 ')+size+'px system-ui,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      const half=ctx.measureText(t).width/2+6;
      x=clamp(x,half,width-half);y=clamp(y,44,height-58);
      ctx.strokeStyle='#030b1ee0';ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeText(t,x,y);
      ctx.fillStyle=c;ctx.fillText(t,x,y);
    }
    const arc=(map,start,end,n=100)=>Array.from({length:n+1},(_,i)=>map(start+(end-start)*i/n));
    function closeUp(cx,cy,B){
      const sinB=Math.sin(B),cosB=Math.cos(B),T=p.tilt*rad;
      const reach=Math.min(width*.43,(height*.5-51)/Math.max(.45,Math.hypot(sinB,Math.sin(T)*cosB)));
      // Preserve the order of the orbits even in the overhead projection.
      const R=Math.min(width*(p.id===5?.124:.18),height*(p.id===5?.187:.265),
        reach/(p.id===5?3.46:p.moons.length>1?2.3:1.7));
      const key=[p.id,width,height,B,density].join('/');
      if(key!==geometryKey){
        ringLayers=null;
        texture??=makeTexture(p);
        renderBall=globe(p,clamp(Math.round(R*2*density),88,400),B,texture);
        geometryKey=key;
      }
      // First rotate into the equator of the planet, then tilt the camera.
      const map=(r,tilt)=>a=>{
        const x=r*Math.cos(a),z=-r*Math.sin(a),y=-x*Math.sin(tilt);
        return [cx+x*Math.cos(tilt),cy+z*sinB-y*cosB,z*cosB+y*sinB];
      };
      const behind=[],front=[];
      function split(project,color,w,layers=[behind,front]){
        const a=arc(project,0,TAU,112);
        for(let i=0;i<2;i++){
          const layer=layers[i];
          let part=[];
          for(const point of a){
            if((point[2]>0)===!!i)part.push(point);
            else if(part.length){part.push(point);layer.push([part,color,w]);part=[]}
          }
          if(part.length)layer.push([part,color,w]);
        }
      }
      const bodies=p.moons.map(([name,days,inc,color,phase],i)=>{
        const r0=R*(p.id===5?2.49:1.48);
        const distance=Math.max(R*1.22,r0+(reach-r0)*(p.moons.length===1?1:i/(p.moons.length-1)));
        const proj=map(distance,(p.id===2?0:T)+inc*rad);
        const a=wrap(phase+time/days*360),[x,y,z]=proj(a*rad);
        const selected=i===moon&&moonMode();
        if(paths.checked)split(proj,selected?'#73d6ffbd':'#d6eaff55',selected?1.5:.95);
        if(selected&&guides.checked){
          line([proj(0),[cx,cy],[x,y]],'#b4ddff85',1,true);
          split(a0=>proj(a0*a/360),'#6ae4ff',2.2);
        }
        const radius=Math.max(3,R*(p.id===2?.224:name==='Titan'?.142:.089));
        return {name,color,x,y,z,radius,selected,i};
      });
      if(!ringLayers&&(p.id===5||p.id===6)){
        // Rings are stationary in planet coordinates. Rasterize each half
        // once per camera change, then composite around the spinning globe.
        const strokes=[[],[]];
        const bands=p.id===5?[[1.26,1.51,'#9c8f813b'],[1.53,1.95,'#f0d5adbd'],[2,2.26,'#c2b092ac'],[2.29,2.31,'#fff2d698']]:[[1.42,1.44,'#d1feff55'],[1.67,1.68,'#87bcd58f']];
        for(const [start,end,col] of bands){
          for(let r=start;r<end;r+=.023)split(map(r*R,T),col,Math.max(1,R*.026),strokes);
        }
        ringLayers=strokes.map(parts=>{
          const tile=document.createElement('canvas');
          tile.width=canvas.width;tile.height=canvas.height;
          const g=tile.getContext('2d');
          g.scale(density,density);
          for(const [points,color,w] of parts){
            g.lineWidth=w;g.strokeStyle=color;g.beginPath();
            points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
            g.stroke();
          }
          return tile;
        });
      }
      const axis=[Math.sin(T)*R*1.33,-Math.cos(T)*cosB*R*1.33];
      if(guides.checked){
        line([[cx,cy-R*1.37],[cx,cy]],'#f0ecb581',1,true);
        line([[cx-axis[0],cy-axis[1]],[cx+axis[0],cy+axis[1]]],'#a9deffcf',1.35,true);
      }
      function layer(strokes,near){
        for(const path of strokes)line(...path);
        if(ringLayers)ctx.drawImage(ringLayers[Number(near)],0,0,width,height);
        for(const body of bodies){
          const {x,y,z,radius,color,selected}=body;
          if((z>=0)!==near)continue;
          if(selected)halo(ctx,x,y,radius+10,'#51cdffbd');
          smallSphere(ctx,x,y,radius,color);
        }
      }
      halo(ctx,cx,cy,R*1.42,p.color+'79');
      layer(behind,false);
      ctx.drawImage(renderBall(time%Math.abs(p.day)/Math.abs(p.day)*360+(p.id===2?-22:0)),cx-R,cy-R,R*2,R*2);
      layer(front,true);
      if(guides.checked&&!moonMode()){
        const [dx,dy]=axis;disc(ctx,cx+dx,cy+dy,2.6,'#c3eaff');
        label(cx+dx,cy+dy+(dy>0?12:-12),p.tilt+'°','#c3eaff',true);
      }
      const captions=[];
      if(guides.checked&&!moonMode())captions.push([cx+axis[0],cy+axis[1]+(axis[1]>0?12:-12)]);
      for(const b of bodies.sort((a,b)=>Number(b.selected)-Number(a.selected))){
        if(b.z<0&&Math.hypot(b.x-cx,b.y-cy)<R)continue;
        hits.push({x:b.x,y:b.y,moon:b.i});
        if(names.checked&&(b.selected||!moonMode()||width>440)){
          const gap=(b.y<cy?-1:1)*(b.radius+11);
          const y=[b.y+gap,b.y-gap].find(y=>y>42&&y<height-57&&
            captions.every(([x0,y0])=>Math.abs(b.x-x0)>64||Math.abs(y-y0)>16)&&
            bodies.every(o=>o===b||Math.abs(o.x-b.x)>34||Math.abs(o.y-y)>o.radius+7));
          if(!y&&!b.selected)continue;
          captions.push([b.x,y||b.y+gap]);
          label(b.x,y||b.y+gap,b.name,b.selected?'#8ceaff':'#f1f6ff',b.selected);
        }
      }
    }
    function system(cx,cy,B){
      const radius=Math.min(width*.439,(height/2-52)/Math.max(.25,Math.sin(B)));
      const sun=Math.max(5,radius*.058);
      const points=[];
      for(const w of worlds){
        const scale=radius*(.175+w.id*.116);
        const node=w.node*rad,inc=w.i*rad;
        const project=angle=>{
          const f=angle+(w.peri-w.node)*rad;
          const r=scale*(1-w.e*w.e)/(1+w.e*Math.cos(angle));
          const x=r*Math.cos(f),y=r*Math.sin(f);
          const u=x*Math.cos(node)-y*Math.sin(node)*Math.cos(inc);
          const v=x*Math.sin(node)+y*Math.cos(node)*Math.cos(inc);
          return [cx+u,cy-v*Math.sin(B)-y*Math.sin(inc)*Math.cos(B)];
        };
        const degrees=orbit(w,time).angle, [x,y]=project(degrees*rad),selected=w===p;
        if(paths.checked)line(arc(project,0,TAU),selected?'#5c95c3':'#d4eaff45');
        if(selected&&guides.checked){
          line([project(0),[cx,cy],[x,y]],'#a8e7ff94',1,true);
          line(arc(project,0,degrees*rad),'#5cd2ff',2.4);
        }
        points.push({x,y,w,r:Math.max(2.5,radius*[.016,.023,.024,.019,.052,.043,.033,.032][w.id])});
      }
      halo(ctx,cx,cy,4*sun,'#ffac22b8');disc(ctx,cx,cy,sun,'#ffdf93');disc(ctx,cx-sun*.14,cy-sun*.15,sun*.73,'#fff6d0');
      const occupied=[];
      for(const {x,y,w,r} of points.sort((a,b)=>Number(b.w===p)-Number(a.w===p))){
        hits.push({x,y,id:w.id});
        if(w===p){
          halo(ctx,x,y,r+12,'#3fb6ffab');ctx.beginPath();ctx.arc(x,y,r+4,0,TAU);ctx.strokeStyle='#71dfff';ctx.lineWidth=1.6;ctx.stroke();
        }
        smallSphere(ctx,x,y,r,w.color);
        if(w.id===5){ctx.beginPath();ctx.ellipse(x,y,r*1.7,r*.36,-.43,0,TAU);ctx.strokeStyle='#ecd099d6';ctx.lineWidth=1.4;ctx.stroke()}
        if(!names.checked)continue;
        // Keep labels clear of other worlds and hide lower-priority ones if space is tight.
        const ly=[y-r-14,y+r+14,y-r-27,y+r+27].find(yy=>
          yy>42&&yy<height-58&&occupied.every(([xx,y0])=>Math.abs(xx-x)>68||Math.abs(y0-yy)>16)
          &&points.every(v=>v.w===w||Math.abs(v.x-x)>31||Math.abs(v.y-yy)>v.r+8));
        if(ly||w===p){
          label(x,ly||y+r+14,w.name,w===p?'#83ebff':'#daebff',w===p);
          occupied.push([x,ly||y+r+14]);
        }
      }
    }
    function paint(now=performance.now(),force=true){
      if(!width||dead)return;
      hits=[];ctx.drawImage(stars,0,0,width,height);
      const B=+tilt.value*rad;
      (solar()?system:closeUp)(width*.5,height*.49,B);
      if(force||now-lastInfo>100){
        const raw=angleAt();
        const a=atEnd?360:raw>359.9999999?0:raw;
        angle.value=String(a);
        angle.setAttribute('aria-valuetext',a.toFixed(1)+' degrees');
        const fraction=a/360;angle.style.setProperty('--level','calc('+fraction*100+'% + '+(17-34*fraction)+'px)');
        text('[data-reading]',a.toFixed(1)+'°');
        text('[data-camera]',tilt.value+'°');
        text('[data-clock]',(+time.toFixed(2)).toLocaleString('en-US')+' d');
        if(solar())text('[data-first]',orbit(p,time).distance.toFixed(2)+' AU');
        lastInfo=now;
      }
    }
    function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h||dead)return;
      width=w;height=h;density=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(w*density);canvas.height=Math.round(h*density);
      ctx.setTransform(density,0,0,density,0,0);stars=sky(width,height,density);paint();
    }
    function tick(now){
      frame=0;
      if(dead||!playing||!visible||document.hidden||!canvas.isConnected)return;
      const dt=last?Math.min(.1,(now-last)/1000):0;
      time+=dt*period()*Number(speed.value)/(solar()?40:moonMode()?28:12);
      last=now;paint(now,false);frame=requestAnimationFrame(tick);
    }
    function schedule(){
      cancelAnimationFrame(frame);last=0;
      if(playing&&visible&&!document.hidden&&!dead)frame=requestAnimationFrame(tick);
      if(playing)atEnd=false;
      text('[data-play]',playing?'Ⅱ  Pause':'▶︎  Play');
      play.setAttribute('aria-label',playing?'Pause motion':'Play motion');
    }
    function setView(next){
      atEnd=false;
      view=next;tilt.value=solar()?'74':moonMode()?'29':'18';
      tilt.dispatchEvent(new Event('input',{bubbles:true}));controls();paint();schedule();
    }
    function choose(id){
      if(id===p.id)return;
      atEnd=false;
      p=worlds[id];moon=0;texture=null;renderBall=null;geometryKey='';
      if(!p.moons.length&&moonMode())view='spin';
      controls();paint();schedule();
    }
    function scrub(value){
      atEnd=value===360;
      const target=solar()?meanFromAngle(p,value):value;
      const now=solar()?wrap(p.L-p.peri+time*360/p.year):angleAt();
      time+=(wrap(target-now+180)-180)*period()/360;
      if(Math.abs(time)<1e-7)time=0;
      paint();
    }
    play.onclick=()=>{playing=!playing;schedule()};
    function pause(){playing=false;schedule()}
    q('[data-reset]').onclick=()=>{
      time=0;moon=0;speed.value='1';paths.checked=names.checked=guides.checked=true;
      playing=!reduce.matches;setView(view);
    };
    tilt.oninput=()=>paint();
    angle.oninput=()=>{pause();scrub(+angle.value)};
    satellite.onchange=()=>{atEnd=false;moon=+satellite.value;controls();paint();schedule()};
    for(const b of all('[data-id]'))b.onclick=()=>choose(+b.dataset.id);
    for(const b of all('[data-view]'))b.onclick=()=>setView(b.dataset.view);
    for(const input of [paths,names,guides])input.onchange=()=>paint();
    canvas.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angleAt(),moved:false};canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x;
      if(!drag.moved&&Math.abs(dx)<5)return;
      if(!drag.moved)pause();
      drag.moved=true;scrub(wrap(drag.a+360*dx/width));
    };
    canvas.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const click=!drag.moved;drag=null;
      if(!click)return;
      const rect=canvas.getBoundingClientRect();
      const distance=b=>Math.hypot(e.clientX-rect.left-b.x,e.clientY-rect.top-b.y);
      const hit=hits.sort((a,b)=>distance(a)-distance(b))[0];
      if(!hit||distance(hit)>23)return;
      if(solar())choose(hit.id);
      else{moon=hit.moon;setView('moon')}
    };
    canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null};
    const resizeWatcher=new ResizeObserver(resize);
    const screenWatcher=new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()});
    const motionChange=()=>{if(reduce.matches)pause()};
    resizeWatcher.observe(canvas);screenWatcher.observe(canvas);
    reduce.addEventListener('change',motionChange);
    document.addEventListener('visibilitychange',schedule);
    controls();resize();schedule();
    return ()=>{
      dead=true;cancelAnimationFrame(frame);resizeWatcher.disconnect();screenWatcher.disconnect();
      document.removeEventListener('visibilitychange',schedule);reduce.removeEventListener('change',motionChange);
      root.replaceChildren();
    };
  }
  const model={id:'solar-system',title:'Solar system',description:'Rotate eight planets, follow their moons and trace an orbit around the Sun.',
    keywords:'planets spin rotation orbit earth mercury venus mars jupiter saturn uranus neptune astronomy solar system moons moon angles satellites space',controls:[],draw:preview,mount};
  for(const subject of ['General Science','Physics','Environmental Science','Geography']){
    const current=window.newaySims?.[subject];
    if(current)window.newaySims[subject]=grade=>[...current(grade),model];
  }
})();

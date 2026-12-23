import { Composition } from "remotion";
import { DOC2SIGN_DURATION, Doc2SignVideo } from "./doc2sign/Video";
import { EXPPEDIFY_DURATION, ExppedifyVideo } from "./exppedify/Video";
import { FISPAL_VIDEO_DURATION, FispalTalkVideo } from "./fispal-video/Video";
import { SICONFIO_DURATION, SiconfioVideo } from "./siconfio/Video";
import { TIMBRAME_DURATION, TimbrameVideo } from "./timbrame/Video";
import { CFDIM_DURATION, CfdiManagerVideo } from "./cfdimanager/Video";
import { DOC2SIGN2_DURATION, Doc2Sign2Video } from "./doc2sign2/Video";
import { DOC2SIGN3_DURATION, Doc2Sign3Video } from "./doc2sign3/Video";
import { DOC2SIGN4_DURATION, Doc2Sign4Video } from "./doc2sign4/Video";
import { DOC2SIGN5_DURATION, Doc2Sign5Video } from "./doc2sign5/Video";
import { DOC2SIGN6_DURATION, Doc2Sign6Video } from "./doc2sign6/Video";
import { DOC2SIGN7_DURATION, Doc2Sign7Video } from "./doc2sign7/Video";
import { EXPPEDIFY2_DURATION, Exppedify2Video } from "./exppedify2/Video";
import { EXPPEDIFY3_DURATION, Exppedify3Video } from "./exppedify3/Video";
import { FISPAL2_DURATION, Fispal2Video } from "./fispal2/Video";
import { MULTIPAC_DURATION, MultipacVideo } from "./multipac/Video";
import { PSC_DURATION, PscVideo } from "./psc/Video";
import { SICONFIO2_DURATION, Siconfio2Video } from "./siconfio2/Video";
import { TIMBRAME2_DURATION, Timbrame2Video } from "./timbrame2/Video";
import { TIMBRAME3_DURATION, Timbrame3Video } from "./timbrame3/Video";
import { TIMBRAME4_DURATION, Timbrame4Video } from "./timbrame4/Video";
import { TIMBRAME5_DURATION, Timbrame5Video } from "./timbrame5/Video";
import { MyComposition } from "./Composition";
import { ABUELO_DURATION, AbueloReel } from "./abuelo/Reel";
import { ALVARO_DURATION, AlvaroReel } from "./alvaro/Reel";
import { ALVARO2_DURATION, Alvaro2Reel } from "./alvaro2/Reel";
import { ALVARO3_DURATION, Alvaro3Reel } from "./alvaro3/Reel";
import { LINA_DURATION, LinaReel } from "./lina/Reel";
import { LINA2_DURATION, Lina2Reel } from "./lina2/Reel";
import { YOLER_DURATION, YolerReel } from "./yoler/Reel";
import { ABUELITOS_DURATION, AbuelitosReel } from "./abuelitos/Reel";
import { DONATIVO_DURATION, DonativoReel } from "./donativo/Reel";
import { ABUELITOS2_DURATION, Abuelitos2Reel } from "./abuelitos2/Reel";
import { SUPER_DURATION, SuperReel } from "./super/Reel";
import { CUENTA_DURATION, CuentaReel } from "./cuenta/Reel";
import { FispalReel, REEL_DURATION } from "./fispal/Reel";
import { BUSCAR_DURATION, BuscarReel } from "./buscar/Reel";
import { CONTROL_DURATION, ControlReel } from "./control/Reel";
import { DISPERSA_DURATION, DispersaReel } from "./dispersa/Reel";
import { ACCESOS_DURATION, AccesosReel } from "./accesos/Reel";
import { RFC_DURATION, RfcReel } from "./rfc/Reel";
import { CONCILIACION_DURATION, ConciliacionReel } from "./conciliacion/Reel";
import { C1_SLIDES, Carrusel1Sat, Carrusel1SatLight } from "./carruseles/C1Sat";
import { C2_SLIDES, Carrusel2Erp } from "./carruseles/C2Erp";
import { C3_SLIDES, Carrusel3Descarga } from "./carruseles/C3Descarga";
import { C4_SLIDES, Carrusel4Trabajo } from "./carruseles/C4Trabajo";
import { C5_SLIDES, Carrusel5Buscar } from "./carruseles/C5Buscar";
import { C6_SLIDES, Carrusel6Factura } from "./carruseles/C6Factura";
import { H as CAR_H, SLIDE_FRAMES as CAR_SF, W as CAR_W } from "./carruseles/kit";
import { AlmacenamientoPost } from "./posts/Almacenamiento";
import { MODULOS_FRAMES, ModulosRfcCarousel } from "./posts/ModulosRFC";
import { VENVERS_FRAMES, VenversCard3D, VenversCarousel } from "./venvers/Carrusel";
import { VenversAsset } from "./venvers/Assets";
import { VenversIllus } from "./venvers/three";
import { calculateReelMetadata, VenversReel } from "./VenversReel";
import { calculateContraloria, ContraloriaReel } from "./contraloria/Reel";
import { TOTAL_FRAMES as CONTRALORIA_FRAMES } from "./contraloria/timings";
import { VENVERS_W_FRAMES, VenversCarouselWhite } from "./venvers/CarruselBlanco";
import { BlingReel, calculateBling } from "./bling/Reel";
import { TOTAL as BLING_FRAMES } from "./bling/theme";
import { PERSONALIZA_FRAMES, PersonalizaCarousel, POST_H, POST_W } from "./posts/Personaliza";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="FispalReel"
        component={FispalReel}
        durationInFrames={REEL_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition id="Timbrame4" component={Timbrame4Video} durationInFrames={TIMBRAME4_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Timbrame5" component={Timbrame5Video} durationInFrames={TIMBRAME5_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Timbrame3" component={Timbrame3Video} durationInFrames={TIMBRAME3_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Timbrame2" component={Timbrame2Video} durationInFrames={TIMBRAME2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Siconfio2" component={Siconfio2Video} durationInFrames={SICONFIO2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Psc" component={PscVideo} durationInFrames={PSC_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Multipac" component={MultipacVideo} durationInFrames={MULTIPAC_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Fispal2" component={Fispal2Video} durationInFrames={FISPAL2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Exppedify3" component={Exppedify3Video} durationInFrames={EXPPEDIFY3_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Exppedify2" component={Exppedify2Video} durationInFrames={EXPPEDIFY2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doc2SignFlow" component={Doc2Sign7Video} durationInFrames={DOC2SIGN7_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doc2SignPagares" component={Doc2Sign6Video} durationInFrames={DOC2SIGN6_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doc2SignCLM" component={Doc2Sign5Video} durationInFrames={DOC2SIGN5_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doc2Sign4" component={Doc2Sign4Video} durationInFrames={DOC2SIGN4_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doc2Sign3" component={Doc2Sign3Video} durationInFrames={DOC2SIGN3_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doc2Sign2" component={Doc2Sign2Video} durationInFrames={DOC2SIGN2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="CfdiManager" component={CfdiManagerVideo} durationInFrames={CFDIM_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Timbrame" component={TimbrameVideo} durationInFrames={TIMBRAME_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Siconfio" component={SiconfioVideo} durationInFrames={SICONFIO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="FispalVideo" component={FispalTalkVideo} durationInFrames={FISPAL_VIDEO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Exppedify" component={ExppedifyVideo} durationInFrames={EXPPEDIFY_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doc2Sign" component={Doc2SignVideo} durationInFrames={DOC2SIGN_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Carrusel6Factura" component={Carrusel6Factura} durationInFrames={C6_SLIDES.length * CAR_SF} fps={30} width={CAR_W} height={CAR_H} />
      <Composition id="Carrusel5Buscar" component={Carrusel5Buscar} durationInFrames={C5_SLIDES.length * CAR_SF} fps={30} width={CAR_W} height={CAR_H} />
      <Composition id="Carrusel4Trabajo" component={Carrusel4Trabajo} durationInFrames={C4_SLIDES.length * CAR_SF} fps={30} width={CAR_W} height={CAR_H} />
      <Composition id="Carrusel3Descarga" component={Carrusel3Descarga} durationInFrames={C3_SLIDES.length * CAR_SF} fps={30} width={CAR_W} height={CAR_H} />
      <Composition id="Carrusel2Erp" component={Carrusel2Erp} durationInFrames={C2_SLIDES.length * CAR_SF} fps={30} width={CAR_W} height={CAR_H} />
      <Composition id="Carrusel2SatClaro" component={Carrusel1SatLight} durationInFrames={C1_SLIDES.length * CAR_SF} fps={30} width={CAR_W} height={CAR_H} />
      <Composition id="Carrusel2Sat" component={Carrusel1Sat} durationInFrames={C1_SLIDES.length * CAR_SF} fps={30} width={CAR_W} height={CAR_H} />
      <Composition id="FispalConciliacion" component={ConciliacionReel} durationInFrames={CONCILIACION_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="FispalRfc" component={RfcReel} durationInFrames={RFC_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="FispalAccesos" component={AccesosReel} durationInFrames={ACCESOS_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="FispalDispersa" component={DispersaReel} durationInFrames={DISPERSA_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="FispalControl" component={ControlReel} durationInFrames={CONTROL_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="FispalBuscar" component={BuscarReel} durationInFrames={BUSCAR_DURATION} fps={30} width={1080} height={1920} />
      <Composition
        id="FispalCuenta"
        component={CuentaReel}
        durationInFrames={CUENTA_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CarruselPersonaliza"
        component={PersonalizaCarousel}
        durationInFrames={PERSONALIZA_FRAMES}
        fps={30}
        width={POST_W}
        height={POST_H}
      />
      <Composition
        id="PostAlmacenamiento"
        component={AlmacenamientoPost}
        durationInFrames={60}
        fps={30}
        width={POST_W}
        height={POST_H}
      />
      <Composition
        id="CarruselModulosRFC"
        component={ModulosRfcCarousel}
        durationInFrames={MODULOS_FRAMES}
        fps={30}
        width={POST_W}
        height={POST_H}
      />
      <Composition
        id="CarruselVenvers"
        component={VenversCarousel}
        durationInFrames={VENVERS_FRAMES}
        fps={30}
        width={1080}
        height={1350}
      />
      <Composition
        id="CarruselVenversBlanco"
        component={VenversCarouselWhite}
        durationInFrames={VENVERS_W_FRAMES}
        fps={30}
        width={1080}
        height={1350}
      />
      <Composition
        id="VenversReel"
        component={VenversReel}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ voice: false, music: false, captions: [], extra: 0 }}
        calculateMetadata={calculateReelMetadata}
      />
      <Composition
        id="VenversContraloria"
        component={ContraloriaReel}
        durationInFrames={CONTRALORIA_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ voice: false, music: false }}
        calculateMetadata={calculateContraloria}
      />
      <Composition
        id="VenversIllus"
        component={VenversIllus}
        durationInFrames={60}
        fps={30}
        width={1000}
        height={1000}
        defaultProps={{ name: "planeta" }}
      />
      <Composition id="BlingReel" component={BlingReel} durationInFrames={BLING_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ voice: false }} calculateMetadata={calculateBling} />
      <Composition id="VenversCard3D" component={VenversCard3D} durationInFrames={60} fps={30} width={560} height={770} />
      <Composition
        id="VenversAsset"
        component={VenversAsset}
        durationInFrames={60}
        fps={30}
        width={1500}
        height={1350}
        defaultProps={{ name: "correo-1" }}
      />
      <Composition id="AbueloReel" component={AbueloReel} durationInFrames={ABUELO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="AlvaroReel" component={AlvaroReel} durationInFrames={ALVARO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Alvaro2Reel" component={Alvaro2Reel} durationInFrames={ALVARO2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Alvaro3Reel" component={Alvaro3Reel} durationInFrames={ALVARO3_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="LinaReel" component={LinaReel} durationInFrames={LINA_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Lina2Reel" component={Lina2Reel} durationInFrames={LINA2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="YolerReel" component={YolerReel} durationInFrames={YOLER_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="AbuelitosReel" component={AbuelitosReel} durationInFrames={ABUELITOS_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="DonativoReel" component={DonativoReel} durationInFrames={DONATIVO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Abuelitos2Reel" component={Abuelitos2Reel} durationInFrames={ABUELITOS2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="SuperReel" component={SuperReel} durationInFrames={SUPER_DURATION} fps={30} width={1080} height={1920} />
    </>
  );
};

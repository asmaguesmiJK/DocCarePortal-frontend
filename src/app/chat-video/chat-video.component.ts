import { Component, ElementRef, ViewChild } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
import { ZegoUIKitPrebuilt } from '@zegocloud/zego-uikit-prebuilt';

@Component({
  selector: 'app-chat-video',
  templateUrl: './chat-video.component.html',
  styleUrls: ['./chat-video.component.css']
})
export class ChatVideoComponent {
@ViewChild('zegoContainer') containerRef!: ElementRef;

  constructor(private service: CrudService) {}

  IsMedecinIn = false;
  IsPatientIn = false;

  ngAfterViewInit(): void {
    this.IsMedecinIn = this.service.isMedecinIn();
    this.IsPatientIn = this.service.isPatientIn();
    this.initializeZegoUIKit();
  }

  initializeZegoUIKit(): void {
   const appID = 386263800;
const serverSecret = 'cb1f0fb0dbce83bd35a52dab03d5a81c';
    const roomID = 'room_test';

    const localUserID = 'user_' + new Date().getTime();

    let localUserName = 'anonymous';
    if (this.IsMedecinIn) {
      localUserName = this.service.userDetailsMedecin().nom;
    } else if (this.IsPatientIn) {
      localUserName = this.service.userDetailsPatient().nom;
    }

    const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
      appID,
      serverSecret,
      roomID,
      localUserID,
      localUserName
    );

    const zp = ZegoUIKitPrebuilt.create(kitToken);
    zp.joinRoom({
      container: this.containerRef.nativeElement,
      scenario: {
        mode: ZegoUIKitPrebuilt.OneONoneCall // ou VideoConference
      }
    });
  }
}

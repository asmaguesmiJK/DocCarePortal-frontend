import { Component } from '@angular/core';
import { CrudService } from '../serviece/crud.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent {
 IsMedecinIn:boolean
  IsPatientIn:boolean
  IsPharmacierIn:boolean
  IslaboratoireIn:boolean
  IsassuranceIn:boolean

    constructor(private service:CrudService,private router:Router) { }
  
    ngOnInit(): void {
      this.IsMedecinIn=this.service.isMedecinIn();
      this.IsPatientIn=this.service.isPatientIn();
      this.IsPharmacierIn=this.service.isPharmacierIn();
      this.IslaboratoireIn=this.service.islaboratoireIn();
      this.IsassuranceIn=this.service.isassuranceIn();
  
    }
}

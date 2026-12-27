import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileSettingRoutingModule } from './profile-setting-routing.module';
import { SharedModule } from '../shared/shared.module';



@NgModule({
  imports: [
    CommonModule,
    ProfileSettingRoutingModule,
    SharedModule
  ]
})
export class ProfileSettingModule { }

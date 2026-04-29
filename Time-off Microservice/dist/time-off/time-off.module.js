"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimeOffModule = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const typeorm_1 = require("@nestjs/typeorm");
const hcm_module_1 = require("../hcm/hcm.module");
const time_off_controller_1 = require("./time-off.controller");
const time_off_service_1 = require("./time-off.service");
const time_off_balance_entity_1 = require("./time-off-balance.entity");
let TimeOffModule = class TimeOffModule {
};
exports.TimeOffModule = TimeOffModule;
exports.TimeOffModule = TimeOffModule = __decorate([
    (0, common_1.Module)({
        imports: [axios_1.HttpModule, hcm_module_1.HcmModule, typeorm_1.TypeOrmModule.forFeature([time_off_balance_entity_1.TimeOffBalance])],
        controllers: [time_off_controller_1.TimeOffController],
        providers: [time_off_service_1.TimeOffService],
    })
], TimeOffModule);
//# sourceMappingURL=time-off.module.js.map
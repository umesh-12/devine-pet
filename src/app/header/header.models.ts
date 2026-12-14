export class appointModel {
    appointmentId: number = 0;
    ownerName: string = '';
    phoneNumber: string = '';
    address: string = '';
    petName: string = '';
    petType: string = '';
    breed: string = '';
    gender: string = '';
    age: string = '';
    appointmentDate: string ="";
    appointmentTime: string = '';
    reasonForVisit: string = '';
    remarks: string = '';
    appointmentStatus: number = 0;
    statusName: string = '';
    createdDate: string | Date = new Date();
    createdBy: number = 0;
    updatedDate: string | Date = new Date();
    updatedBy: number = 0;

}

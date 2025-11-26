import { Component, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NewUser } from 'src/app/Model/NewUser';
import { Task } from 'src/app/Model/task';
import { CounterService } from 'src/app/Services/counter.service';

@Component({
  selector: 'app-create-task',
  templateUrl: './create-task.component.html',
  styleUrls: ['./create-task.component.css']
})
export class CreateTaskComponent {
  @Output()
  CloseForm: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() emitTaskData: EventEmitter<Task> = new EventEmitter<Task>();
  @Input() isEditMode: boolean = false;
  @Input() selectedTask: Task
  @ViewChild('taskForm') taskForm: NgForm;
  counterService: CounterService = inject(CounterService);
  @Input() userList: NewUser[]

  ngOnInit(): void {
    //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
    //Add 'implements OnInit' to the class.
    this.counterService.increment('create-task');
    console.log("userList, child", this.userList);
    
  }

  OnCloseForm(){
    this.CloseForm.emit(false);
  }

  onSubmit(form: NgForm){
    this.emitTaskData.emit(form.value);
    console.log("onSubmit",form.value);
    this.OnCloseForm();
  }

  ngAfterViewInit(){
    setTimeout(() => {
      this.taskForm.form.patchValue(this.selectedTask)    
    }, 0);
  }
}

import { Component, inject } from '@angular/core';
import { Task } from '../../Model/task';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { map, Subscription } from 'rxjs';
import { TaskService } from '../../Services/task.service';
import { UserResponse } from 'src/app/Model/UserResponse';
import { NewUser } from 'src/app/Model/NewUser';

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.css']
})
export class OverviewComponent {
  showCreateTaskForm: boolean = false;
  taskList: Task[] = [];

  http: HttpClient = inject(HttpClient);
  loadingTask: boolean;
  taskService: TaskService = inject(TaskService);
  isEditMode: boolean = false
  selectedTask: Task;
  errorMessage: string;
  errorSub: Subscription;
  showTaskDetails: boolean = false;
  taskDetails: any;
  userList: NewUser[] = [];

  ngOnInit(){
    this.fetchAllUser();    
    this.errorSub = this.taskService.errorSubject.subscribe({next: (errMsg) => {
      this.setErrorMessage(errMsg);
    }})
  }
  ngOnDestroy(){
    if(this.errorSub){
      this.errorSub.unsubscribe();
    }
  }

  OpenCreateTaskForm(){
    this.showCreateTaskForm = true;
    this.isEditMode = false;
    this.selectedTask = {title: '',
      description: '',
      createdAt: '',
      priority:'',
      status: '',
      assignedTo: '',
      assignee: ''
     }
  }

  CloseCreateTaskForm(){
    this.showCreateTaskForm = false;
  }

  createOrUpdateTask(data: Task){
    if( !this.isEditMode)
      this.taskService.createTask(data);
    else
      this.taskService.updateTask(this.selectedTask.id, data);
    setTimeout(() => {
      this.fetchAllTasks(); 
      this.CloseCreateTaskForm();
    },1000);
    
  }

  fetchAllTasks(){
    this.loadingTask = true;
    this.taskService.getAllTasks().subscribe({next:data => {
        this.taskList = data;
        this.taskList.forEach( task => {
          const name = this.userList.filter( user => user.id == task.assignedTo)[0]?.name || task.assignedTo;
          task['assignee'] = name
        })
        console.log("taskList :: ",this.taskList);
        setTimeout(() => {
          this.loadingTask = false;
        });
      },error:(err) => {
        // handle error here
        this.taskList = [];
        this.loadingTask = false;
        console.error('Error fetching tasks:', err);
        this.setErrorMessage(err);
      }}      
    );
   
  }

  fetchAllUser(){
    this.taskService.fetchAllUser().subscribe( { next: data => {
      this.userList = data;
      console.log("User list", this.userList);
      this.fetchAllTasks();
    }, error: (err) => {
      console.log('Error in loading user list');
      this.setErrorMessage(err);
      
    }})
  }

  deleteTask(taskid){
    console.log("Task deleted", taskid);
    this.taskService.deleteTask(taskid);
    setTimeout(() => {
     this.fetchAllTasks(); 
    },1000);
  }

  // Delete all tasks
  clearAllTask(){
    this.taskService.deleteAllTask();
    setTimeout(() => {
     this.fetchAllTasks(); 
    },1000);
  }

  onEditTask(id: string | undefined){
    // Open the form with existing data
    this.isEditMode = true;
    this.showCreateTaskForm = true;
    this.selectedTask = this.taskList.find(item => item.id === id);
    console.log("selectedTask", this.selectedTask);
  }

  setErrorMessage(err: HttpErrorResponse){
    this.errorMessage = err.error.error;

    setTimeout(() => {
      this.errorMessage= null;
    }, 3000);
  }



  closeTaskDetails(){
    this.showTaskDetails = false;
  }

  showCurrentTaskDetails(id: string | undefined){
    
    this.taskService.fetchTask(id).subscribe( {next: data => {
      this.taskDetails = data;
      console.log("Task Details:", this.taskDetails);
      setTimeout( () => {
        this.showTaskDetails = true;
      },0)
    }});
    
  }
}

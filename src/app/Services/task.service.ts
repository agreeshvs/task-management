import { HttpClient, HttpErrorResponse, HttpEventType, HttpHeaders, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Task } from "../Model/task";
import { catchError, map, Subject, Subscription, take, tap, throwError, exhaustMap, BehaviorSubject } from "rxjs";
import { LoggingService } from "./logging.service";
import { AuthService } from "./auth.service";
import { environment } from "src/environments/environment.development";
import { UserResponse } from "../Model/UserResponse";

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  http: HttpClient = inject(HttpClient);
  errorSubject = new Subject<HttpErrorResponse>();
  loggingService: LoggingService = inject(LoggingService);
  authService: AuthService = inject(AuthService);
  firebaseURL = environment.firebaseURL;

  createTask(task: Task) {
    // const headers = new HttpHeaders({'my-header': 'hello-world'});
    this.http.post(
      this.firebaseURL+'/task.json', 
      task
    )
    .pipe( catchError( (err: HttpErrorResponse) => {
      // this.errorSubject.next(err);
      const errorObj = {statusCode: err.status, errorMessage: err.message, datetime: new Date()}
      this.loggingService.logError(errorObj);
      return throwError( () => err)
    }) )
    .subscribe({error: (err)=>{
      console.error('Error creating task:', err);
      this.errorSubject.next(err);
    }})
  }

  deleteTask(taskid) {
    this.http.delete(this.firebaseURL+'/task/' + taskid + '.json',{observe: 'events'})
    .pipe( tap( (event)=> {
      console.log(event);
      if( event.type === HttpEventType.Response) {
        console.log('Delete response received', event.body);
      }
    }),catchError( (err: HttpErrorResponse) => {
      // this.errorSubject.next(err);
      const errorObj = {statusCode: err.status, errorMessage: err.message, datetime: new Date()}
      this.loggingService.logError(errorObj);
      return throwError( () => err)
    }) )
    .subscribe({error: (err)=>{
      console.error('Error creating task:', err);
      this.errorSubject.next(err);
    }})
  }

  deleteAllTask() {
    this.http.delete(this.firebaseURL+'/task.json/')
    .pipe( catchError( (err: HttpErrorResponse) => {
      // this.errorSubject.next(err);
      const errorObj = {statusCode: err.status, errorMessage: err.message, datetime: new Date()}
      this.loggingService.logError(errorObj);
      return throwError( () => err)
    }) )
    .subscribe({error: (err)=>{
      console.error('Error creating task:', err);
      this.errorSubject.next(err);
    }})
  }

  fetchAllUser(){
    return this.http.get<UserResponse>(
      this.firebaseURL+'/users.json'
    ).pipe(
      map( (response) => {
        console.log(response);
        let users = [];
        for( let key in response){
          if( response.hasOwnProperty(key) ){
            users.push({...response[key], id: key})
          }
        }
        return users;
      }), catchError( (err: HttpErrorResponse) => {
        const errorObj = {statusCode: err.status, errorMessage: err.message, datetime: new Date()}
        this.loggingService.logError(errorObj);
        return throwError( () => err)
      })
    )
  }

  getAllTasks() {
    return this.http.get<{ [key: string]: Task }>(
        this.firebaseURL+'/task.json',
      ).pipe(
        map((response) => {
        console.log(response);
        // Transform data
        let tasks = [];
        for (let key in response) {
          if (response.hasOwnProperty(key)) {
            tasks.push({ ...response[key], id: key });
          }
        }
        return tasks;
      }), catchError((err: HttpErrorResponse) => {
        // this.errorSubject.next(err);
        const errorObj = {statusCode: err.status, errorMessage: err.message, datetime: new Date()}
        this.loggingService.logError(errorObj);
        return throwError( () => err)
      }))
  }

  updateTask(taskid: string, task: Task){
    this.http.put(this.firebaseURL+'/task/' + taskid + '.json', task)
    .pipe( catchError( (err: HttpErrorResponse) => {
      // this.errorSubject.next(err);
      const errorObj = {statusCode: err.status, errorMessage: err.message, datetime: new Date()}
      this.loggingService.logError(errorObj);
      return throwError( () => err)
    }) )
    .subscribe({error: (err)=>{
      console.error('Error creating task:', err);
      this.errorSubject.next(err);
    }})
  }

  fetchTask(taskid: string){
    return this.http.get<{ [key: string]: Task }>(
      this.firebaseURL+'/task/' + taskid + '.json'
    ).pipe(map((response) => {
      // Transform data
      console.log(response)
      let task = {}
      task = {...response, id: taskid};
      return task
    }))
  }
} 
import { BaseEventHandler } from '../base.handler';
import { UserCreatedEvent } from '$events/user/user-created.event';
import { UserOnboardingWorkflowDefinition } from '$temporal/client';

export type UserCreatedEventHandlerParams = {
  userOnboardingWorkflow?: UserOnboardingWorkflowDefinition;
};

export class UserCreatedEventHandler extends BaseEventHandler<UserCreatedEvent> {
  private readonly userOnboardingWorkflow: UserOnboardingWorkflowDefinition;
  
  static readonly eventName = 'user.created';

  // NOTIFICATION_REVIEW [HIGH|Bug]: `params` is required (not optional), but EventsEmitter
  // instantiates handlers with `new HandlerClass()` — no arguments. This will throw a TypeError:
  // "Cannot read properties of undefined (reading 'userOnboardingWorkflow')".
  // Fix: change signature to `constructor(params: UserCreatedEventHandlerParams = {})`.
  constructor(params: UserCreatedEventHandlerParams) {
    super();
    this.userOnboardingWorkflow = params.userOnboardingWorkflow ?? new UserOnboardingWorkflowDefinition();
  }

  async handle(event: UserCreatedEvent): Promise<void> {
    console.log(`✅ [Handler] Event logged successfully`);
    const { handle } = await this.userOnboardingWorkflow.start({
      data: {
        userId: event.data.userId,
        email: event.data.email,
      },
    });
    console.log(`✅ [Handler] Workflow started successfully:`, handle);
  }
}

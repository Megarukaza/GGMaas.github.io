export const apiStatusMeanings: Record<number, string> = {
  400: 'The submitted information is invalid. Check the form fields.',
  401: 'You are not signed in, or your email or password is incorrect.',
  403: 'You are signed in, but your account does not have permission to do this.',
  404: 'The requested item could not be found.',
  409: 'This request conflicts with existing data.',
  422: 'The submitted information could not be processed.',
  500: 'The server encountered an error. Please try again later.',
  502: 'The server could not reach a required service.',
  503: 'The service is temporarily unavailable.',
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
    this.name = 'ApiError'
  }
}

type ProblemDetails = {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

export async function createApiError(response: Response): Promise<ApiError> {
  let problem: ProblemDetails | undefined
  try {
    problem = await response.json() as ProblemDetails
  } catch {
    problem = undefined
  }

  const validationMessages = Object.values(problem?.errors ?? {}).flat()
  const message = validationMessages.length > 0
    ? validationMessages.join(' ')
    : problem?.detail ||
      problem?.title ||
      apiStatusMeanings[response.status] ||
      `Request failed (${response.status}).`

  return new ApiError(message, response.status)
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return error.message || apiStatusMeanings[error.status] || fallback
  }
  return error instanceof Error && error.message ? error.message : fallback
}

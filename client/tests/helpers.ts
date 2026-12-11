import { fireEvent, screen } from "@testing-library/react";

export const VALID_USERNAME = "octocat";
export const VALID_REPOSITORY = "Hello-World";

export const USERNAME_LABEL_PATTERN = /username/i;
export const REPOSITORY_LABEL_PATTERN = /repository/i;
export const SUBMIT_BUTTON_PATTERN = /dashboard/i;

export function navigateTo(path: string): void {
  window.history.pushState({}, "", path);
}

export function submitRepositorySearch(
  username = VALID_USERNAME,
  repository = VALID_REPOSITORY,
): void {
  const usernameInput = screen.getByLabelText(USERNAME_LABEL_PATTERN);
  const repositoryInput = screen.getByLabelText(REPOSITORY_LABEL_PATTERN);
  const submitButton = screen.getByRole("button", {
    name: SUBMIT_BUTTON_PATTERN,
  });

  fireEvent.change(usernameInput, { target: { value: username } });
  fireEvent.change(repositoryInput, { target: { value: repository } });
  fireEvent.click(submitButton);
}

import account from "./account.json";
import apiErrors from "./apiErrors.json";
import auth from "./auth.json";
import common from "./common.json";
import errorPages from "./errorPages.json";
import metadata from "./metadata.json";
import navigation from "./navigation.json";
import ui from "./ui.json";
import validation from "./validation.json";

const messages = {
  account,
  apiErrors,
  auth,
  common,
  errorPages,
  metadata,
  navigation,
  ui,
  validation,
};

export type Messages = typeof messages;

export default messages;

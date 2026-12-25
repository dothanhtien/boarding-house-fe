import common from "./common.json";
import errorPages from "./errorPages.json";
import navigation from "./navigation.json";
import validation from "./validation.json";

const messages = { common, errorPages, navigation, validation };

export type Messages = typeof messages;

export default messages;
